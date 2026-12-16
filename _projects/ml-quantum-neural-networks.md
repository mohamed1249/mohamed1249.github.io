---
title: "ML: Quantum Neural Networks for Regression"
date: 2026-12-16
status: "Completed"
field: "ML"
tools:
  - Python
  - PennyLane
  - PyTorch
  - CUDA
  - Scikit-learn
excerpt: "A coursework study of quantum neural networks, with a simulated 10-qubit regressor and a circuit-depth comparison on a reduced slice localization dataset."
---

## What I wanted to understand

How can a circuit built from linear quantum gates produce a nonlinear prediction? In this coursework project, I studied how input values become rotation angles, how trainable gates mix the resulting quantum states, and how measurements turn those states into features for a classical prediction layer.

I used the ten PLS components from my [feature reduction project](/projects/ml-feature-reduction-comparison/) to test the idea on the same slice localization task. The model used a ten-qubit circuit with two trainable entangling layers and a classical linear output. I simulated it with PennyLane and PyTorch on a GTX 1650.

## Regression results

| Model | Validation R² | RMSE |
| --- | ---: | ---: |
| Hybrid QNN on 10 PLS components | 0.91665 | 6.42514 |
| OLS on the same PLS components and fitting rows | 0.85690 | 8.41870 |

Both models used 38,474 fitting rows and were evaluated on the same 10,688 validation rows. The QNN used another 4,275 training rows to select its checkpoint. It reduced RMSE by about 24% relative to matched OLS and took about 30 minutes to train.

## What changed with circuit depth

In a separate experiment with 1,024 fitting rows and three random initializations per depth, increasing the circuit from two to four layers raised mean validation R² from 0.827 to 0.846 and increased mean training time from about 45 to 83 seconds. The best individual run used two layers. That made speed and consistency part of the comparison alongside accuracy.

The regression result is specific to a reused validation split and an OLS baseline. A classical nonlinear baseline would help establish how much of the improvement comes from the QNN architecture.
