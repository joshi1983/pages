# copied from: https://www.w3schools.com/python/numpy/numpy_array_join.asp

import numpy as np

arr1 = np.array([1, 2, 3])

arr2 = np.array([4, 5, 6])

arr = np.concatenate((arr1, arr2))

print(arr)