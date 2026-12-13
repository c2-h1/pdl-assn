# What Makes a Good Representation?

An interactive essay on representation learning: https://c2-h1.github.io/pdl-assn/

This page holds the technical notes for the drawing demo in the section "How does a neural network see your drawing?"

## How does the map work?

Each encoder turns a centered 28 × 28 sketch into 64 numbers. Raw pixels use all 784 intensities. Each map uses principal component analysis (PCA) to find two directions of high variation among the normalized gallery vectors. Your drawing uses the same projection, with each axis scaled to fit.

We compare drawings using cosine similarity, which measures how closely their vectors point in the same direction. We rank neighbors before projecting because two dimensions can hide differences. Replay shows the position after each stroke. The motion between maps just helps you track the same sketches.

The classifier got 87.8% of the held-out drawings right. It trained on complete sketches, so its early guesses can be unreliable. Scores are softmax outputs over just these 20 words: bicycle, cat, airplane, apple, fish, flower, house, tree, umbrella, clock, car, butterfly, star, sun, eyeglasses, triangle, mushroom, lightning, guitar, chair.

## Training details and data

Each model used the first 1,000 bitmap drawings per category for 12 epochs. The next 50 form the gallery and the following 150 form the test set. All three encoders share the same architecture. The autoencoder reconstructs pixels. The contrastive model pairs two random affine views of each sketch, including possible horizontal flips. The game classifier predicts the 20 category labels.

The bars show a single run of ridge regression on unit-length features with one-hot targets and a penalty of 0.1. The first N drawings per class supply labels. Both pretrained encoders saw all 20,000 training images without labels. We omit the game classifier because it already saw every training label.

Training code: [`doodles/train.py`](doodles/train.py)

Drawings come from Google's [Quick, Draw! Dataset](https://github.com/googlecreativelab/quickdraw-dataset) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
