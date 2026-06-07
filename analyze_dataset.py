import pandas as pd

data = pd.read_csv("Eng-Tamil.csv")

print(data.head())

print("\nColumns:")
print(data.columns)

print("\nShape:")
print(data.shape)

print("\nInfo:")
print(data.info())

print("\nMissing Values:")
print(data.isnull().sum())

print(data.columns)

