from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from flask_sqlalchemy import SQLAlchemy

from conversation_model import chatbot_response
from grammar_model import correct_grammar
from vocabulary_model import get_vocabulary

app = Flask(__name__)

app.secret_key = "linguabot_secret_key"

# ================= DATABASE =================

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///users.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)

# ================= USER TABLE =================

class User(db.Model):

    id = db.Column(db.Integer, primary_key=True)

    fullname = db.Column(
        db.String(100),
        nullable=False
    )

    email = db.Column(
        db.String(100),
        unique=True,
        nullable=False
    )

    password = db.Column(
        db.String(100),
        nullable=False
    )

# ================= HOME =================

@app.route("/")
def home():

    username = session.get("user", "Guest User")

    email = session.get("email", "Not Logged In")

    return render_template(
        "index.html",
        username=username,
        email=email
    )

# ================= LOGIN =================

@app.route("/login", methods=["GET", "POST"])
def login():

    if request.method == "POST":

        email = request.form["email"]
        password = request.form["password"]

        user = User.query.filter_by(
            email=email,
            password=password
        ).first()

        if user:

            session["user"] = user.fullname
            session["email"] = user.email

            return redirect(url_for("home"))

        else:

            return "Invalid Email or Password!"

    return render_template("login.html")

# ================= GUEST MODE =================

@app.route("/guest")
def guest():

    session["user"] = "Guest User"
    session["email"] = "Guest Mode"

    return redirect(url_for("home"))

# ================= LOGOUT =================

@app.route("/logout")
def logout():

    session.clear()

    return redirect(url_for("home"))


# ================= SIGNUP =================

@app.route("/signup", methods=["GET", "POST"])
def signup():

    if request.method == "POST":

        fullname = request.form["fullname"]
        email = request.form["email"]
        password = request.form["password"]

        existing_user = User.query.filter_by(
            email=email
        ).first()

        if existing_user:

            return "Email already exists!"

        new_user = User(
            fullname=fullname,
            email=email,
            password=password
        )

        db.session.add(new_user)
        db.session.commit()

        # Auto Login After Signup

        session["user"] = new_user.fullname
        session["email"] = new_user.email

        return redirect(url_for("home"))

    return render_template("signup.html")

# ================= CHAT TABLE =================
class Chat(db.Model):

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    user_email = db.Column(
        db.String(100),
        nullable=False
    )

    title = db.Column(
        db.String(200),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        default=db.func.current_timestamp()
    )

# ================= SETTINGS =================

@app.route("/settings", methods=["GET", "POST"])
def settings():

    if "user" not in session:

        return redirect(url_for("home"))

    user = User.query.filter_by(
        email=session["email"]
    ).first()

    if request.method == "POST":

        user.fullname = request.form["fullname"]

        user.email = request.form["email"]

        new_password = request.form["password"]

        if new_password:

            user.password = new_password

        db.session.commit()

        # Update Session

        session["user"] = user.fullname

        session["email"] = user.email

        # Redirect with Success Message

        return redirect(
            url_for(
                "home",
                success=1
            )
        )

    return redirect(url_for("home"))

# ================= CHAT =================

@app.route("/chat", methods=["POST"])
def chat():

    data = request.json

    user_message = data.get("message", "")
    mode = data.get("mode", "conversation")

    if mode == "grammar":

        reply = correct_grammar(user_message)

    elif mode == "conversation":

        reply = chatbot_response(user_message)

    elif mode == "vocabulary":

        reply = get_vocabulary(user_message)

    else:

        reply = "Invalid mode."

    return jsonify({
        "reply": reply
    })

class Message(db.Model):

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    chat_id = db.Column(
        db.Integer,
        nullable=False
    )

    sender = db.Column(
        db.String(20),
        nullable=False
    )

    content = db.Column(
        db.Text,
        nullable=False
    )

@app.route("/create_chat", methods=["POST"])
def create_chat():

    if "email" not in session:

        return jsonify({
            "error": "Login required"
        })

    chat = Chat(

        user_email=session["email"],

        title="New Chat"
    )

    db.session.add(chat)

    db.session.commit()

    return jsonify({

        "id": chat.id,

        "title": chat.title

    })

# ================= CREATE DATABASE =================

with app.app_context():

    db.create_all()

# ================= RUN =================

if __name__ == "__main__":

    app.run(debug=True)