"""Run from repo root with Python 3.12, numpy and torch. Downloads only the first 1200 drawings per class."""
import base64
import json
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
import torch
from torch import nn
import torch.nn.functional as F

classes = "bicycle cat airplane apple fish flower house tree umbrella clock car butterfly star sun eyeglasses triangle mushroom lightning guitar chair".split()
cache = Path.home() / ".cache" / "blog-quickdraw"
cache.mkdir(exist_ok=True, parents=True)
out = Path(__file__).parent

def download(name):
    path = cache / (name + ".npy")
    size = 80 + 1200 * 784
    if not path.exists() or path.stat().st_size != size:
        url = "https://storage.googleapis.com/quickdraw_dataset/full/numpy_bitmap/" + name + ".npy"
        subprocess.run(["curl", "-fsSL", "--retry", "3", "-r", f"0-{size-1}", url, "-o", str(path)], check=True)
    with path.open("rb") as f:
        assert np.lib.format.read_magic(f) == (1, 0)
        shape, _, dtype = np.lib.format.read_array_header_1_0(f)
        assert shape[1:] == (784,) and dtype == np.uint8
        return np.fromfile(f, dtype).reshape(1200, 784)

torch.manual_seed(42)
torch.set_num_threads(4)
with ThreadPoolExecutor(5) as pool:
    data = torch.tensor(np.stack(list(pool.map(download, classes)))).float()/255

def split(a, b):
    return data[:, a:b].flatten(0, 1), torch.arange(len(classes)).repeat_interleave(b-a)

x, y = split(0, 1000)
gallery, labels = split(1000, 1050)
test, truth = split(1050, 1200)
print("Loaded", x.shape)

def views(batch):
    theta = torch.eye(2, 3).repeat(len(batch), 1, 1)
    theta += torch.randn_like(theta)*.075
    theta[:, 0, 0] *= torch.randint(2, (len(batch),))*2-1
    images = batch.view(-1, 1, 28, 28)
    grid = F.affine_grid(theta, images.shape, align_corners=False)
    return F.grid_sample(images, grid, align_corners=False).flatten(1)

def train(task):
    encoder = nn.Sequential(nn.Unflatten(1, (1,28,28)), nn.Conv2d(1,12,5,2,2), nn.ReLU(),
                            nn.Conv2d(12,24,3,2,1), nn.ReLU(), nn.Flatten(), nn.Linear(1176,64))
    if task == "classifier":
        head = nn.Linear(64, len(classes))
    elif task == "autoencoder":
        head = nn.Sequential(nn.Linear(64,256), nn.ReLU(), nn.Linear(256,784))
    else:
        head = nn.Sequential(nn.Linear(64,128), nn.ReLU(), nn.Linear(128,64))
    opt = torch.optim.Adam([*encoder.parameters(), *head.parameters()], lr=.002)
    for epoch in range(12):
        for idx in torch.randperm(len(x)).split(256):
            batch = x[idx]
            if task == "contrastive":
                z = F.normalize(head(encoder(torch.cat([views(batch),views(batch)]))))
                logits = (z @ z.T)/.15
                logits.fill_diagonal_(-1e6)
                loss = F.cross_entropy(logits, torch.arange(len(z)).roll(len(batch)))
            elif task == "autoencoder":
                loss = F.binary_cross_entropy_with_logits(head(encoder(batch)), batch)
            else:
                loss = F.cross_entropy(head(encoder(views(batch))), y[idx])
            opt.zero_grad()
            loss.backward()
            opt.step()
        print(task, epoch+1, loss.item())
    return encoder, head

tasks = ["classifier", "autoencoder", "contrastive"]
models = {task: train(task) for task in tasks}
torch.manual_seed(42)  # fixed projection seed

def pack(tensor):
    return base64.b64encode(tensor.contiguous().numpy().tobytes()).decode()

def accuracy(scores):
    return round(100 * (scores.argmax(1)==truth).float().mean().item(), 1)

@torch.no_grad()
def export():
    bundle = dict(classes=classes, images=pack((gallery*255).byte()), spaces={})
    for task in ["pixels", *tasks]:
        space = bundle["spaces"][task] = {}
        if task == "pixels":
            encoder = nn.Identity()
        else:
            encoder, head = models[task]
            space["weights"] = [pack(p) for p in encoder.parameters()]
            if task == "classifier":
                space["weights"].extend(pack(p) for p in head.parameters())
                bundle["accuracy"] = accuracy(head(encoder(test)))
        ref = F.normalize(encoder(gallery))
        if task != "pixels":
            space["vectors"] = pack(ref)
        mean = ref.mean(0)
        _, _, v = torch.pca_lowrank(ref - mean, q=8, center=False, niter=8)
        axes = v[:, :2].T
        axes = axes / ((ref-mean) @ axes.T).abs().amax(0)[:,None]
        space["projection"] = [pack(axes), pack(axes @ mean)]
        if task != "classifier":
            # Frozen features, fixed ridge penalty, balanced label budgets.
            train_z = F.normalize(torch.cat([encoder(b) for b in x.split(512)]))
            test_z = F.normalize(encoder(test))
            scores = []
            for n in [10,50,100,1000]:
                use = torch.arange(len(x)) % 1000 < n
                z = train_z[use]
                w = torch.linalg.solve(z.T @ z + .1*torch.eye(z.size(1)), z.T @ F.one_hot(y[use]).float())
                scores.append(accuracy(test_z @ w))
            space["scores"] = scores
            print(task, scores)
    print("classifier", bundle["accuracy"])
    (out/"models.js").write_text("const DOODLES = " + json.dumps(bundle) + ";\n")

export()
