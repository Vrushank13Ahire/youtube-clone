# 🎥 YouTube Clone (Django)

A feature-rich YouTube-inspired web application built with **Django**, **WebRTC**, **Django Channels**, and **JavaScript**. Users can upload videos, create channels, watch content, interact with creators, purchase premium subscriptions, and broadcast live streams with real-time video sharing.

---

## ✨ Features

### 👤 User Authentication

* User Sign Up
* User Sign In
* User Sign Out
* Session-based authentication
* User profile with profile picture

### 📺 Video Platform

* Upload videos
* Upload thumbnails
* Video playback
* Video descriptions
* View count tracking
* Video categories
* Creator channels
* Recommended videos

### ❤️ User Library

* Liked Videos

### 🔍 Search

* Search videos
* Search channels
* Category-based filtering

### 📡 Live Streaming

* Start live stream
* Camera streaming
* Screen sharing
* WebRTC peer-to-peer streaming
* Real-time signaling using Django Channels
* End stream notifications
* Automatic viewer disconnection when stream ends

### 👥 Channel Features

* Create channel
* Subscribe / Unsubscribe
* Subscriber count
* View Count
* Like Count

### 💎 Premium Membership

* Multiple subscription plans
* Razorpay payment integration
* Premium-only experience

### 📢 Advertisements

* Video advertisements for non-premium users
* Ad management system

---

# 🛠 Tech Stack

## Backend

* Python 3
* Django 6
* Django Channels
* Daphne

## Frontend

* HTML
* CSS
* JavaScript

## Database

* SQLite (Development)

## Real-Time Communication

* WebRTC
* WebSocket
* Django Channels

## Media Storage

* Local Storage
* Cloudinary (Supported)

## Payment Gateway

* Razorpay

---

# 📂 Project Structure

```text
youtube/
│
├── Auth/
├── Videos/
├── Library/
├── LiveStreams/
├── Advertisement/
├── Premium/
│
├── static/
├── templates/
├── media/
│
├── youtube/
│   ├── settings.py
│   ├── urls.py
│   ├── asgi.py
│   └── wsgi.py
│
├── manage.py
└── requirements.txt
```

---

# 🚀 Installation

## 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/youtube-clone.git

cd youtube-clone
```

---

## 2. Create Virtual Environment

Windows

```bash
python -m venv venv
```

Activate

```bash
venv\Scripts\activate
```

Linux / macOS

```bash
python3 -m venv venv

source venv/bin/activate
```

---

## 3. Install Dependencies

```bash
pip install -r requirements.txt
```

---

## 4. Create a `.env` File

Create a `.env` file in the project root.

Example:

```env
DJANGO_SECRET_KEY=your_secret_key

DEBUG=True

ALLOWED_HOSTS=127.0.0.1,localhost

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

---

## 5. Apply Migrations

```bash
python manage.py makemigrations

python manage.py migrate
```

---

## 6. Create Superuser (Optional)

```bash
python manage.py createsuperuser
```

---

## 7. Run the Development Server

```bash
python manage.py runserver
```

Visit:

```
http://127.0.0.1:8000/
```

---

# 📡 Live Streaming

The project uses:

* WebRTC for peer-to-peer video streaming
* Django Channels for signaling
* WebSockets for exchanging offers, answers, and ICE candidates

Supported features include:

* Camera streaming
* Screen sharing
* Multiple viewers
* End stream handling
* Automatic viewer notifications

---

# 📷 Screenshots

 Home Page

![Home Page](screenshots/home.png)

## ▶️ Watch Page

![Watch Page](screenshots/watch.png)



# ⚠ Environment Variables

Do **not** commit your `.env` file.

Keep the following values private:

* Django Secret Key
* Cloudinary API Keys
* Razorpay Keys

---

# 🤝 Contributing

Contributions are welcome.

1. Fork the repository
2. Create a new branch

```bash
git checkout -b feature-name
```

3. Commit your changes

```bash
git commit -m "Add new feature"
```

4. Push your branch

```bash
git push origin feature-name
```

5. Open a Pull Request

---

# 📄 License

This project is intended for educational and personal learning purposes.

---

# 👨‍💻 Author

**Vrushank Ahire**

GitHub: https://github.com/Vrushank13Ahire
