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
excerpt: "My first trip into the quantum realm, from a one-qubit example to a 10-qubit regression experiment and a closer look at what more layers buy."
---

I took ten PLS components into the quantum realm. My GTX 1650 came with me. It had no say in the matter.

This started as an Advanced Statistics report about **how quantum neural networks work**. The practical experiment was the bonus. In my [feature reduction project](/projects/ml-feature-reduction-comparison/), ten partial least squares (PLS) components had already carried almost as much *linear predictive signal* as 372 original predictors. I wanted to understand how a quantum circuit learns, then see what it could do with those same ten numbers.

If I come back in six months and remember only the wormhole joke, here's where to start.

- [How a QNN makes a prediction](#how-a-qnn-makes-a-prediction)
- [How it learns](#how-it-learns)
- [The slice localization experiment](#the-slice-localization-experiment)
- [What happened when I added layers](#what-happened-when-i-added-layers)
- [How to pick this up again](#how-to-pick-this-up-again)

## How a QNN makes a prediction

The kind of quantum neural network I built is a **hybrid model**. A quantum circuit turns inputs into ten measured values. A regular linear layer turns those values into one prediction. A classical optimizer trains the whole thing.

Think of one row going through the model:

| Step | What happens in my model |
| --- | --- |
| Encode | Scale ten PLS scores into angles. Each angle controls a Y rotation on one qubit. |
| Transform | Apply two layers of trainable rotations and entangling gates. |
| Measure | Read the expected Pauli-Z measurement for each of the ten qubits. |
| Predict | Multiply the ten readouts by learned weights, add a bias, and return one value. |

A **qubit** starts in a state. In the simplest example I start it in the state called zero. A Y rotation by angle x gives the state amplitudes cos(x/2) and sin(x/2). Squaring them gives the probabilities of measuring 0 and 1. Pauli-Z assigns +1 to outcome 0 and −1 to outcome 1, so its expected value is:

**E[Z] = P(0) − P(1) = cos²(x/2) − sin²(x/2) = cos(x).**

At x = 0, the readout is +1. At x = π/2, the outcomes are equally likely and the expectation is 0. At x = π, it is −1. That's a nonlinear curve from one input angle. On hardware I'd estimate the expectation from repeated measurements. My ideal simulator calculated it directly. The figure illustrates the gate over a full period. For regression, my input angles stayed between −π/2 and π/2.

![A single Y rotation produces a cosine Pauli-Z expectation as the input angle varies](/assets/images/qnn-angle-encoding.png)

This cleared up the part that confused me most. A gate is **linear in the quantum state amplitudes**. The angle changes those amplitudes through sine and cosine, and measurement probabilities depend on their squared magnitudes. Linearity in the state can therefore sit happily next to nonlinearity in the original data. Physics did not file a bug report.

With ten qubits, entangling gates can make readouts depend on several encoded inputs together. The final linear layer then combines those already nonlinear readouts. Which input patterns the circuit can express depends on its encoding and gates. Repeating the encoding between trainable layers is called **data re-uploading** and can make more input frequencies accessible. My model encoded the data once. Adding trainable layers in my depth experiment changed how the encoded state was processed. [Schuld, Sweke and Meyer on data encoding](https://arxiv.org/abs/2008.08605)

## How it learns

| Piece | A conventional neural network | My hybrid QNN |
| --- | --- | --- |
| Input | A vector of numbers | The same sort of vector, encoded as rotation angles |
| Trainable part | Layer weights and biases | Gate angles plus the weights and bias of the classical head |
| Nonlinearity | Activations such as ReLU or tanh | Angle encoding and expectation measurements, with gates that can mix information across qubits |
| Training | Predict, compute a loss, take gradients, update weights | Same training loop. The gradients also pass through a simulated circuit. |

In the notebook I fed batches of 64 rows through the model and compared the predictions with the standardized target using mean squared error. PyTorch differentiated through PennyLane's statevector simulator, and Adam updated the parameters with a learning rate of 0.01. Two layers of three rotation angles per qubit gave **60 circuit parameters**. Ten output weights and one bias brought the total to **71**. [Mitarai et al., Quantum Circuit Learning](https://arxiv.org/abs/1803.00745)

Backpropagation here means differentiating a simulation that runs on a classical machine. On quantum hardware, one way to estimate derivatives for suitable gates is the **parameter-shift rule**. You evaluate the circuit with a gate angle shifted in two directions and combine the results. The optimizer still runs classically. [Schuld et al., Evaluating Analytic Gradients on Quantum Hardware](https://arxiv.org/abs/1811.11184)

Ten qubits have **2¹⁰ = 1,024 complex amplitudes** in a statevector. A simulator has to represent that state and run the gates for many rows and batches. More qubits make the state grow exponentially, and more layers add operations. The GTX 1650 accelerated the classical simulation. Its refusal to turn into a quantum computer was one of the few predictable things about this project.

## The slice localization experiment

The dataset had **53,437 cleaned rows**. PLS had already learned ten components from the original 372 predictors using the historical training split and its target. That's different from PCA, which looks for variation in the inputs without seeing the target. PLS gave the QNN ten inputs to encode. Computing those components still depends on the original inputs.

| Partition | Rows | Role |
| --- | ---: | --- |
| Fitting | 38,474 | Update the QNN weights and fit matched OLS |
| Tuning | 4,275 | Pick the best QNN checkpoint |
| Validation | 10,688 | Compare all four models on the same observations |

I fitted the QNN's angle scaler on the fitting rows, mapped inputs to **[−π/2, π/2]**, and clipped values beyond the fitted range. I standardized the target for optimization and converted predictions back to the original scale for MAE and RMSE. The OLS models used standardized predictors without angle clipping. The matched OLS answers what a linear model does with the same ten components and fitting rows. The full-training PLS baseline reproduces the earlier report's setup, where OLS could use all 42,749 training rows because it needed no tuning split.

### The result

| Model | Fit rows | Validation R² ↑ | MAE ↓ | RMSE ↓ |
| --- | ---: | ---: | ---: | ---: |
| Hybrid QNN, ten PLS components | 38,474 | **0.91665** | **4.47625** | **6.42514** |
| Matched OLS, ten PLS components | 38,474 | 0.85690 | 6.23019 | 8.41870 |
| Full-training OLS, ten PLS components | 42,749 | 0.85687 | 6.23124 | 8.41966 |
| Full-training OLS, 372 original predictors | 42,749 | 0.86191 | 6.09436 | 8.26991 |

RMSE puts more weight on large errors. It dropped by about **24%** against matched OLS, from 8.42 to 6.43 in the target's original units. The model trained for about **30 minutes**. Tuning MSE reached its best value, **0.0921**, at epoch 18. Training stopped at epoch 23 and restored the epoch-18 weights.

![Training and tuning MSE over 23 epochs, with the restored checkpoint marked at epoch 18](/assets/images/qnn-learning-curves.png)

My reading is that the ten components still held patterns a linear prediction couldn't express. A classical nonlinear model could also capture that structure. I only compared against OLS here, so I can claim a win over **these linear baselines on this split**. The validation rows had been used in the earlier project, the split was by row, and the PLS fit had already seen the targets from the later tuning subset. A patient-separated evaluation with PLS refitted inside the split would give a cleaner generalization estimate.

## What happened when I added layers

I wanted to see if more layers paid for themselves. I trained depths **1, 2, and 4** for eight epochs each, with three random initializations per depth and the same **1,024 fitting**, **256 tuning**, and **1,024 validation** rows. I picked each run's checkpoint using its tuning loss. This smaller experiment answers a question about depth **under a fixed budget**. The scores from the main regression used a different budget and validation set.

| Layers | Mean validation R² ± SD | Mean training time | Mean initial gradient RMS |
| --- | ---: | ---: | ---: |
| 1 | 0.69288 ± 0.08214 | 27.3 s | 0.02683 |
| 2 | 0.82703 ± 0.03373 | 45.5 s | 0.01032 |
| 4 | 0.84561 ± 0.00670 | 82.8 s | 0.00594 |

![Validation scores from each random initialization and average training time at one, two, and four circuit layers](/assets/images/qnn-depth-comparison.png)

Four layers had the best average and the tightest spread across the three runs. Two layers produced the best single run, **0.86152**, and took about half as long on average. The extra layers had a decent case. They also sent an invoice.

A gradient tells the optimizer how the loss changes when it nudges a parameter. Initial gradient RMS got smaller as I added layers. The variance of each parameter's gradient across seeds, averaged across parameters, also dropped from **0.000571** to **0.000114** to **0.000034**. A **barren plateau** is a scaling problem where gradients can become very small as the system grows. My experiment kept ten qubits fixed and used three seeds, so it recorded a depth trend for this setup. Testing for a plateau would require a larger scaling study. [McClean et al., Barren Plateaus in Quantum Neural Network Training Landscapes](https://arxiv.org/abs/1803.11173)

## How to pick this up again

1. Start with one qubit and the cosine example. Add qubits after the encoding and measurement make sense.
2. Keep the four blocks visible in the code: encode the inputs, apply the trainable circuit, read the expectations, and fit the classical head.
3. On a new environment, check the PyTorch build and run one forward pass and one gradient step before trying a full training run. My first setup had CPU-only PyTorch and a broken NumPy bridge. After installing CUDA PyTorch, I also had to construct the starting state on the same device as the input tensors. The CUDA smoke check caught that before another long run.
4. For a stronger comparison, I would add a classical nonlinear baseline on the same PLS inputs and use patient-separated evaluation. For another depth study, I would keep the row subsets fixed and report the spread across seeds alongside training time.

So yeah, my first trip into the quantum realm involved fewer wormholes than advertised and a lot more PyTorch. Somewhere between figuring out what a qubit does and watching the model beat my old linear regression baseline, I got hooked. Now I want to find out where this stuff actually changes the game. Preferably before my GTX 1650 files a complaint.
