# copied from: https://www.w3schools.com/python/numpy/numpy_ufunc_hyperbolic.asp
import numpy as np

arr = np.array([np.pi/2, np.pi/3, np.pi/4, np.pi/5])

x = np.cosh(arr)

print(x)