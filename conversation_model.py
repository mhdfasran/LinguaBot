import pandas as pd

data = pd.read_csv("datasets/conversation.csv")

def chatbot_response(user_message):

    user_message = user_message.lower().strip()

    for index, row in data.iterrows():

        question = str(row["question"]).lower().strip()

        if user_message == question:

            return row["answer"]

    return "I'm not sure how to respond to that yet."

    # Exact match
    for index, row in data.iterrows():

        question = str(row["question"]).lower().strip()

        if user_message == question:

            return row["answer"]

    # Partial match
    for index, row in data.iterrows():

        question = str(row["question"]).lower().strip()

        if user_message in question:

            return row["answer"]

    return "I'm not sure how to respond to that yet."