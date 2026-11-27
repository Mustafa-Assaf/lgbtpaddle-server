<<<<<<< HEAD
require("dotenv").config();

const app = require("./app");
const connectDB = require("./db");
=======
const app = require("./app");
const connectDB = require("./db")
>>>>>>> dca4771381ba141093d36ce009f409f0831cbe44

const PORT = process.env.PORT || 5005;

async function startServer() {
<<<<<<< HEAD
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

=======
    await connectDB();

    app.listen(PORT,() => {
        console.log(`Server running on port ${PORT}`)
    })
}
>>>>>>> dca4771381ba141093d36ce009f409f0831cbe44
startServer();