from nltk.corpus import wordnet

def get_vocabulary(word):

    synsets = wordnet.synsets(word)

    if not synsets:

        return "No vocabulary suggestions found."

    meaning = synsets[0].definition()

    examples = synsets[0].examples()

    if examples:
        example_sentence = examples[0]
    else:
        example_sentence = f"I used the word '{word}' in a sentence."

    synonyms = set()

    for syn in synsets:

        for lemma in syn.lemmas():

            synonym = lemma.name().replace("_", " ")

            if synonym.lower() != word.lower():

                synonyms.add(synonym)

    response = f"Word: {word.capitalize()}\n\n"

    response += f"Meaning:\n{meaning}\n\n"

    response += "Similar Words:\n"

    for synonym in list(synonyms)[:10]:

        response += f"• {synonym}\n"

    response += f"\nExample Sentence:\n\"{example_sentence}\""

    return response