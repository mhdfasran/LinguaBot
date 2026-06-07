import pandas as pd
import language_tool_python

# ================= LOAD TOOL =================

tool = language_tool_python.LanguageTool('en-US')

# ================= LOAD DATASET =================

df = pd.read_csv("datasets/Grammar Correction.csv")

# Clean columns

df["Ungrammatical Statement"] = (
    df["Ungrammatical Statement"]
    .astype(str)
    .str.strip()
)

df["Standard English"] = (
    df["Standard English"]
    .astype(str)
    .str.strip()
)

# ================= CORRECTION FUNCTION =================

def correct_grammar(sentence):

    sentence = sentence.strip()

    # SEARCH DATASET FIRST

    match = df[
        df["Ungrammatical Statement"]
        .str.lower()
        ==
        sentence.lower()
    ]

    if not match.empty:

        corrected = match.iloc[0]["Standard English"]

        return f"""
✅ Corrected Sentence:

{corrected}

📚 Source:
Grammar Dataset
"""

    # ================= LANGUAGE TOOL =================

    matches = tool.check(sentence)

    corrected = language_tool_python.utils.correct(
        sentence,
        matches
    )

    response = f"""
✅ Corrected :

{corrected}
"""

    if matches:

        response += "\n📝 Explanation:\n\n"

        for match in matches[:5]:

            response += f"• {match.message}\n"

    else:

        response += "\n🎉 No grammar mistakes found."

    return response