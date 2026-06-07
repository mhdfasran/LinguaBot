from transformers import AutoTokenizer
from transformers import AutoModelForSeq2SeqLM

tokenizer = AutoTokenizer.from_pretrained(
    "vennify/t5-base-grammar-correction"
)

model = AutoModelForSeq2SeqLM.from_pretrained(
    "vennify/t5-base-grammar-correction"
)

sentence = "grammar: she dont like apple"

inputs = tokenizer(
    sentence,
    return_tensors="pt"
)

outputs = model.generate(
    **inputs,
    max_length=128
)

corrected = tokenizer.decode(
    outputs[0],
    skip_special_tokens=True
)

print(corrected)