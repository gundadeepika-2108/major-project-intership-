# 🚀 QUICK START GUIDE
## Real-Time Chat App - Get Running in 5 Minutes!

### Step 1: Install Dependencies
Open PowerShell/Command Prompt in the project folder and run:
```powershell
npm install
```

### Step 2: Start MongoDB
**Option A - Local MongoDB:**
If you have MongoDB installed locally:
```powershell
# Windows (run as Administrator)
net start MongoDB

# If MongoDB is not installed, download from:
# https://www.mongodb.com/try/download/community
```

**Option B - MongoDB Atlas (Cloud - Recommended):**
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for free account
3. Create a free cluster (M0)
4. Click "Connect" → "Connect your application"
5. Copy the connection string
6. Replace MONGODB_URI in `.env` file:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/chatapp
   ```

### Step 3: Start the Server
```powershell
npm run dev
```

You should see:
```
╔════════════════════════════════════════╗
║   🚀 Chat App Server Running          ║
║   📡 Port: 3000                       ║
║   🌍 Environment: development         ║
╚════════════════════════════════════════╝
✅ MongoDB Connected
```

### Step 4: Open in Browser
Navigate to: **http://localhost:3000**

### Step 5: Create Accounts & Test
1. **Register first user:**
   - Username: alice
   - Email: alice@test.com
   - Password: password123

2. **Open another browser/tab (incognito mode)**
3. **Register second user:**
   - Username: bob
   - Email: bob@test.com
   - Password: password123

4. **Start chatting!**
   - Click "New Chat"
   - Search for the other user
   - Send messages in real-time
   - See typing indicators
   - Check online status

---

## 🔧 Troubleshooting

### MongoDB Connection Failed
```
❌ Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Fix:** MongoDB is not running. Start MongoDB or use MongoDB Atlas.

### Port 3000 Already in Use
```
❌ Error: listen EADDRINUSE: address already in use :::3000
```
**Fix:** Change PORT in `.env` to 3001 or 4000

### Module Not Found Error
```
❌ Error: Cannot find module 'express'
```
**Fix:** Run `npm install` again

### Cannot GET /
```
❌ Error: Cannot GET /
```
**Fix:** Make sure you're accessing http://localhost:3000 (not just localhost)

---

## 📂 Important Files to Know

| File | Purpose |
|------|---------|
| `server.js` | Main server entry point |
| `.env` | Configuration (MongoDB URL, PORT, etc.) |
| `package.json` | Dependencies and scripts |
| `public/index.html` | Frontend UI |
| `public/js/app.js` | Frontend JavaScript |

---

## 🎯 Testing Checklist

- [ ] User registration works
- [ ] User login works
- [ ] Can create private chat
- [ ] Messages send in real-time
- [ ] Typing indicator appears
- [ ] Online status shows correctly
- [ ] Message history loads
- [ ] Can search for users
- [ ] Logout works

---

## 📝 Development Commands

```powershell
# Install dependencies
npm install

# Run in development mode (auto-restart)
npm run dev

# Run in production mode
npm start

# Check if server is running
# Open browser: http://localhost:3000/api/health
```

---

## 🌐 Testing with Multiple Users

### Method 1: Multiple Browsers
- Open in Chrome, Firefox, and Edge
- Create different accounts in each
- Test real-time messaging

### Method 2: Incognito/Private Windows
- Open multiple incognito windows in same browser
- Each window acts as a different user

### Method 3: Different Devices
- Access from phone: `http://YOUR_IP:3000`
- Get your IP: Run `ipconfig` in PowerShell
- Look for IPv4 Address

---

## 🎨 Customization Ideas

Want to make it your own? Try these:

1. **Change colors:** Edit Tailwind classes in `index.html`
2. **Add emojis:** Integrate emoji picker library
3. **Change port:** Update PORT in `.env`
4. **Add avatars:** Use different avatar service
5. **Custom welcome message:** Edit the empty chat screen

---

## 📚 Learning Resources

**Want to learn more?**
- Socket.IO docs: https://socket.io/docs/
- MongoDB Atlas: https://www.mongodb.com/cloud/atlas
- Express.js: https://expressjs.com/
- JWT: https://jwt.io/introduction

---

## 🆘 Need Help?

Common issues and solutions:

1. **"Cannot connect to MongoDB"**
   → Use MongoDB Atlas (cloud) instead of local

2. **"Unauthorized" errors**
   → Check if JWT_SECRET is set in .env

3. **Messages not sending**
   → Check browser console for errors
   → Make sure Socket.IO is connected

4. **Typing indicator not working**
   → Open browser DevTools → Network → WS
   → Check if WebSocket is connected

---

## ✅ Success Checklist

Your setup is complete when:
- ✅ Server starts without errors
- ✅ MongoDB connects successfully
- ✅ Can register a new user
- ✅ Can login with credentials
- ✅ Can send and receive messages
- ✅ Typing indicator works
- ✅ Online status updates

---

**Ready to impress in your interview? Make sure you can explain:**
1. How Socket.IO works (WebSocket + HTTP fallback)
2. How JWT authentication works
3. Database schema design (Users, Rooms, Messages)
4. Real-time event handling
5. Security measures (password hashing, token validation)

**Good luck with your internship project! 🚀**
