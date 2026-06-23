# Backend Explanation for Viva

This backend is the API layer of the CRM project. It is built with Node.js, Express.js, MongoDB, and Mongoose.

The frontend sends HTTP requests to this backend. The backend receives those requests, validates data, talks to MongoDB through Mongoose models, and sends JSON responses back to the frontend.

## Backend Folder Structure

```text
backend/
  config/
    db.js
  controllers/
    authController.js
    customerController.js
    invoiceController.js
  middleware/
    authMiddleware.js
  models/
    Customer.js
    Invoice.js
    User.js
  routes/
    authRoutes.js
    customerRoutes.js
    invoiceRoutes.js
  .env
  package-lock.json
  package.json
  server.js
```

## Main Flow of the Backend

1. `server.js` starts the Express server.
2. `server.js` loads environment variables from `.env`.
3. `server.js` calls `connectDB()` from `config/db.js` to connect MongoDB.
4. Routes are mounted:
   - `/api/auth` goes to `authRoutes.js`
   - `/api/customers` goes to `customerRoutes.js`
   - `/api/invoices` goes to `invoiceRoutes.js`
5. Route files decide which controller function should handle each URL.
6. Controller files contain the main logic.
7. Controller files use model files to create, read, update, or delete MongoDB data.
8. Protected routes use `authMiddleware.js` to check the JWT token before allowing access.

## `server.js`

### Purpose

`server.js` is the main entry point of the backend. When we run the backend using `npm start` or `npm run dev`, this is the file that starts first.

### What It Does

It imports the main backend dependencies:

- `express` is used to create the API server.
- `cors` allows the frontend to communicate with the backend.
- `dotenv` loads environment variables from the `.env` file.
- `connectDB` connects the project to MongoDB.

It also imports all route files:

- `authRoutes`
- `customerRoutes`
- `invoiceRoutes`

### Important Code Concepts

`dotenv.config()` loads variables like `MONGO_URI`, `JWT_SECRET`, `PORT`, and `CLIENT_URL` from `.env`.

`connectDB()` connects the backend to MongoDB before the API starts handling requests.

`app.use(express.json())` allows the server to read JSON data sent in request bodies. Without this, `req.body` would not work properly.

`cors({ origin, credentials: true })` allows the frontend URL to call the backend API.

### Routes Registered in `server.js`

```js
app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/invoices", invoiceRoutes);
```

This means:

- Authentication APIs start with `/api/auth`
- Customer APIs start with `/api/customers`
- Invoice APIs start with `/api/invoices`

### Error Handling

There is a 404 handler for unknown API routes:

```js
app.use((req, res) => {
  res.status(404).json({ message: "API route not found" });
});
```

There is also a general server error handler:

```js
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error. Please try again later." });
});
```

### Viva Answer

If the teacher asks, "What is `server.js`?", you can say:

`server.js` is the starting point of my backend. It creates the Express app, connects to MongoDB, applies middleware like CORS and JSON parsing, connects all route files, handles unknown routes, and starts the server on the selected port.

## `config/db.js`

### Purpose

`db.js` is responsible for connecting the backend to MongoDB.

### What It Imports

- `mongoose` to connect Node.js with MongoDB.
- `dns` to set DNS servers.

### Why DNS Servers Are Set

```js
dns.setServers(["1.1.1.1", "8.8.8.8"]);
```

This helps Node.js resolve MongoDB Atlas SRV records on networks where the default DNS resolver may fail. MongoDB Atlas connection strings often use SRV records.

### Main Function

```js
const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};
```

This function checks if `MONGO_URI` exists. If it exists, it connects to MongoDB. If the connection fails, the backend stops using `process.exit(1)` because the API cannot work correctly without the database.

### Viva Answer

`config/db.js` keeps the database connection separate from the main server file. It uses Mongoose to connect to MongoDB using `MONGO_URI` from `.env`. If the connection fails, it stops the server because database access is required for the CRM.

## `models/User.js`

### Purpose

`User.js` defines the structure of user documents in MongoDB.

### Schema Fields

The user has:

- `name`: required string, trimmed.
- `email`: required string, unique, lowercase, trimmed.
- `password`: required string, minimum 6 characters.

### Timestamps

```js
{ timestamps: true }
```

This automatically adds:

- `createdAt`
- `updatedAt`

### Why Password Is Stored

The password field stores the hashed password, not the plain password. The hashing happens in `authController.js` before creating the user.

### Viva Answer

`User.js` is a Mongoose model that defines how users are stored in MongoDB. It includes name, email, and password fields. Email is unique and lowercase. Password has a minimum length. Timestamps are enabled to track when a user was created or updated.

## `models/Customer.js`

### Purpose

`Customer.js` defines the MongoDB structure for CRM customers.

### Schema Fields

The customer has:

- `name`: customer name, required.
- `email`: customer email, required.
- `phone`: customer phone number, required.
- `company`: customer company name, required.
- `status`: required, must be one of `Lead`, `Active`, or `Inactive`.
- `address`: optional address.
- `notes`: optional notes.

### Status Enum

```js
enum: ["Lead", "Active", "Inactive"]
```

This prevents invalid customer statuses from being saved.

### Default Status

```js
default: "Lead"
```

If no status is provided, the customer starts as a lead.

### Viva Answer

`Customer.js` defines the customer collection structure. It stores customer contact details, company information, CRM status, address, and notes. The status field uses an enum so only valid statuses can be saved.

## `models/Invoice.js`

### Purpose

`Invoice.js` defines the structure of invoice documents in MongoDB.

### Schema Fields

The invoice has:

- `customer`: MongoDB ObjectId reference to a `Customer`.
- `serviceName`: required service name.
- `serviceDescription`: optional service details.
- `amount`: required number, cannot be negative.
- `date`: invoice date, defaults to current date.
- `summary`: optional invoice summary.

### Relationship With Customer

```js
customer: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Customer",
  required: [true, "Customer is required"]
}
```

This creates a relationship between an invoice and a customer. The invoice stores the customer's `_id`, and Mongoose can later populate the full customer data.

### Why `populate()` Is Useful

In the invoice controller, `populate("customer")` is used. This replaces the customer id with the complete customer object in the response.

### Viva Answer

`Invoice.js` defines invoice data. Each invoice belongs to a customer using a MongoDB ObjectId reference. It stores service name, description, amount, date, and summary. The amount cannot be negative, and the date defaults to the current date.

## `controllers/authController.js`

### Purpose

`authController.js` contains the business logic for user registration, login, and getting the current logged-in user.

### Imported Packages

- `bcryptjs` is used to hash and compare passwords.
- `jsonwebtoken` is used to create JWT tokens.
- `User` is the Mongoose model for users.

### `createToken(userId)`

This helper function creates a JWT token:

```js
jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
```

The token stores the user id and expires in 7 days.

### `sendUserResponse(res, user, statusCode)`

This helper sends a consistent response after registration or login.

It returns:

- `token`
- user id
- user name
- user email

It does not return the password.

### `registerUser(req, res)`

This function handles user registration.

Steps:

1. Reads `name`, `email`, and `password` from `req.body`.
2. Checks that all required fields exist.
3. Checks that the password length is at least 6.
4. Checks if a user with the same email already exists.
5. Hashes the password using bcrypt.
6. Creates the user in MongoDB.
7. Sends back the user data and JWT token.

### `loginUser(req, res)`

This function handles user login.

Steps:

1. Reads `email` and `password` from `req.body`.
2. Checks that both fields exist.
3. Finds the user by email.
4. Compares the entered password with the stored hashed password.
5. If correct, sends back user data and a JWT token.
6. If incorrect, sends an unauthorized response.

### `getMe(req, res)`

This returns the currently logged-in user.

It depends on `authMiddleware.js`, because that middleware verifies the token and adds the user to `req.user`.

### Viva Answer

`authController.js` manages authentication. It registers users by validating input, hashing passwords, and saving users. It logs users in by checking email and comparing hashed passwords. It creates JWT tokens so protected routes can identify logged-in users.

## `controllers/customerController.js`

### Purpose

`customerController.js` contains the logic for customer CRUD operations.

CRUD means:

- Create
- Read
- Update
- Delete

### `allowedStatuses`

```js
const allowedStatuses = ["Lead", "Active", "Inactive"];
```

This array is used when filtering customers by status.

### `getCustomers(req, res)`

This function fetches customers from MongoDB.

It supports query filters:

- `search`
- `status`

Example URL:

```text
/api/customers?search=ali&status=Active
```

If `search` is provided, it searches customer names using a case-insensitive regex.

If `status` is valid, it filters customers by status.

Customers are sorted by newest first:

```js
.sort({ createdAt: -1 })
```

### `getCustomerById(req, res)`

This function fetches one customer using the id from `req.params.id`.

If no customer is found, it returns 404.

If the id format is invalid, it returns 400.

### `createCustomer(req, res)`

This function creates a new customer using `req.body`.

Mongoose validates the data based on the rules in `Customer.js`.

If successful, it returns status 201.

### `updateCustomer(req, res)`

This function updates a customer by id.

Important options:

```js
{
  new: true,
  runValidators: true
}
```

- `new: true` returns the updated customer.
- `runValidators: true` makes sure schema validations still apply during update.

### `deleteCustomer(req, res)`

This function deletes a customer by id.

If the customer does not exist, it returns 404.

If deletion is successful, it returns a success message.

### Viva Answer

`customerController.js` handles all customer operations. It can fetch all customers, search and filter customers, fetch one customer by id, create a customer, update a customer, and delete a customer. It uses the `Customer` model to interact with MongoDB.

## `controllers/invoiceController.js`

### Purpose

`invoiceController.js` contains the logic for invoice creation and invoice fetching.

### Imported Models

- `Customer` is used to check that the selected customer exists.
- `Invoice` is used to create and fetch invoices.

### `createInvoice(req, res)`

This function creates a new invoice.

It reads these fields from `req.body`:

- `customer`
- `serviceName`
- `serviceDescription`
- `amount`
- `date`
- `summary`

Required fields:

- `customer`
- `serviceName`
- `amount`

Important validation:

```js
if (!customer || !serviceName || amount === undefined)
```

`amount === undefined` is used instead of `!amount` because an amount of `0` is technically valid according to the schema.

Before creating the invoice, it checks:

```js
const selectedCustomer = await Customer.findById(customer);
```

This makes sure the invoice is not created for a non-existing customer.

After creating the invoice, it uses:

```js
await invoice.populate("customer");
```

This sends the invoice response with full customer details instead of only the customer id.

### `getInvoices(req, res)`

This function fetches all invoices.

It uses:

```js
.populate("customer")
```

to include customer details with each invoice.

It sorts invoices by newest first.

### `getInvoiceById(req, res)`

This function fetches one invoice by id.

If the invoice does not exist, it returns 404.

If the id is invalid, it returns 400.

### Viva Answer

`invoiceController.js` handles invoice operations. It creates invoices only for existing customers, fetches all invoices, and fetches a single invoice by id. It uses `populate("customer")` so invoice responses include customer details.

## `middleware/authMiddleware.js`

### Purpose

`authMiddleware.js` protects private routes. It checks whether the request has a valid JWT token.

### How It Works

The frontend sends the token in the request header:

```text
Authorization: Bearer token_here
```

The middleware checks:

1. Does the authorization header exist?
2. Does it start with `Bearer `?
3. Is the token valid according to `JWT_SECRET`?
4. Does the user from the token still exist in the database?

If everything is valid, it adds the user to the request:

```js
req.user = user;
```

Then it calls:

```js
next();
```

This allows the route controller to continue.

### Why Password Is Excluded

```js
User.findById(decoded.id).select("-password");
```

This fetches the user but removes the password from the result.

### Viva Answer

`authMiddleware.js` verifies JWT tokens. It checks the `Authorization` header, verifies the token using `JWT_SECRET`, finds the user in MongoDB, removes the password field, attaches the user to `req.user`, and allows the request to continue.

## `routes/authRoutes.js`

### Purpose

`authRoutes.js` defines authentication-related API endpoints.

### Routes

```js
router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);
```

Full URLs:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Protected Route

`/me` uses `protect`, so only a logged-in user with a valid token can access it.

### Viva Answer

`authRoutes.js` maps authentication URLs to authentication controller functions. Register and login are public, while `/me` is protected by JWT middleware.

## `routes/customerRoutes.js`

### Purpose

`customerRoutes.js` defines all customer-related API endpoints.

### Protection

```js
router.use(protect);
```

This means every customer route requires a valid JWT token.

### Routes

```js
router.route("/")
  .get(getCustomers)
  .post(createCustomer);
```

Full URLs:

- `GET /api/customers`
- `POST /api/customers`

```js
router.route("/:id")
  .get(getCustomerById)
  .put(updateCustomer)
  .delete(deleteCustomer);
```

Full URLs:

- `GET /api/customers/:id`
- `PUT /api/customers/:id`
- `DELETE /api/customers/:id`

### Viva Answer

`customerRoutes.js` maps customer API URLs to customer controller functions. All customer routes are protected, so users must log in before creating, viewing, updating, or deleting customers.

## `routes/invoiceRoutes.js`

### Purpose

`invoiceRoutes.js` defines all invoice-related API endpoints.

### Protection

```js
router.use(protect);
```

This means every invoice route requires login.

### Routes

```js
router.route("/")
  .get(getInvoices)
  .post(createInvoice);
```

Full URLs:

- `GET /api/invoices`
- `POST /api/invoices`

```js
router.get("/:id", getInvoiceById);
```

Full URL:

- `GET /api/invoices/:id`

### Viva Answer

`invoiceRoutes.js` maps invoice URLs to invoice controller functions. All invoice routes are protected. It supports creating invoices, getting all invoices, and getting one invoice by id.

## `.env`

### Purpose

`.env` stores environment variables and secret configuration values.

### Common Variables in This Backend

This backend expects values such as:

```text
PORT=5000
MONGO_URI=mongodb_connection_string
JWT_SECRET=secret_key_for_tokens
CLIENT_URL=http://localhost:3000
```

### Why `.env` Is Important

Sensitive values should not be hardcoded inside source files. For example, database connection strings and JWT secrets should be stored in `.env`.

### Viva Answer

`.env` stores configuration and secret values like MongoDB connection URL, JWT secret, server port, and frontend URL. The project loads these values using `dotenv`.

## `package.json`

### Purpose

`package.json` describes the backend project, its scripts, and its dependencies.

### Important Scripts

```json
"start": "node server.js",
"dev": "nodemon server.js"
```

- `npm start` runs the backend normally.
- `npm run dev` runs the backend with nodemon, which restarts the server automatically when files change.

### Dependencies

- `bcryptjs`: hashes and compares passwords.
- `cors`: allows frontend-backend communication.
- `dotenv`: loads environment variables.
- `express`: creates the backend API server.
- `jsonwebtoken`: creates and verifies JWT tokens.
- `mongoose`: connects to MongoDB and defines schemas/models.

### Dev Dependencies

- `nodemon`: restarts the server automatically during development.

### Viva Answer

`package.json` contains project metadata, npm scripts, and dependency lists. It tells Node which packages the backend needs and how to start the server.

## `package-lock.json`

### Purpose

`package-lock.json` locks the exact versions of installed npm packages.

### Why It Matters

It makes dependency installation consistent. If another person runs `npm install`, npm can install the same package versions used in this project.

### Viva Answer

`package-lock.json` records exact dependency versions. It helps keep installations consistent across different computers.

## `node_modules/`

### Purpose

`node_modules` contains the installed npm packages used by the backend.

### Important Note

We do not usually edit files inside `node_modules`. It is generated by running:

```text
npm install
```

### Viva Answer

`node_modules` is the folder where npm stores installed dependencies like Express, Mongoose, bcrypt, and JWT libraries. It is generated automatically and should not be manually edited.

## Complete API Summary

### Authentication APIs

| Method | URL | Protected | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | No | Register a new user |
| POST | `/api/auth/login` | No | Login user and return token |
| GET | `/api/auth/me` | Yes | Get current logged-in user |

### Customer APIs

| Method | URL | Protected | Purpose |
| --- | --- | --- | --- |
| GET | `/api/customers` | Yes | Get all customers |
| POST | `/api/customers` | Yes | Create customer |
| GET | `/api/customers/:id` | Yes | Get one customer |
| PUT | `/api/customers/:id` | Yes | Update customer |
| DELETE | `/api/customers/:id` | Yes | Delete customer |

### Invoice APIs

| Method | URL | Protected | Purpose |
| --- | --- | --- | --- |
| GET | `/api/invoices` | Yes | Get all invoices |
| POST | `/api/invoices` | Yes | Create invoice |
| GET | `/api/invoices/:id` | Yes | Get one invoice |

## Important Viva Concepts

### What Is Express?

Express is a Node.js framework used to create backend APIs. In this project, Express handles routes, middleware, requests, and responses.

### What Is Mongoose?

Mongoose is an ODM for MongoDB. It lets us define schemas and models, then use methods like `find`, `findById`, `create`, `findByIdAndUpdate`, and `findByIdAndDelete`.

### What Is JWT?

JWT means JSON Web Token. It is used for authentication. After login, the backend gives the frontend a token. The frontend sends that token with protected requests. The backend verifies it before allowing access.

### What Is Middleware?

Middleware is a function that runs between the request and the final controller. In this project, `authMiddleware.js` checks authentication before protected routes are accessed.

### What Is CORS?

CORS allows the frontend and backend to communicate when they are running on different origins, such as frontend on port 3000 and backend on port 5000.

### What Is `req.body`?

`req.body` contains data sent by the frontend in the request body, usually for POST and PUT requests.

### What Is `req.params`?

`req.params` contains dynamic URL values, such as the `id` in `/api/customers/:id`.

### What Is `req.query`?

`req.query` contains query string values, such as `search` and `status` in `/api/customers?search=ali&status=Active`.

### What Is `populate()`?

`populate()` is a Mongoose feature that replaces an ObjectId reference with the full related document. In this project, invoices use `populate("customer")` to show customer details with invoice data.

## Short Viva Summary

This backend is a Node.js and Express API for a CRM system. It uses MongoDB as the database and Mongoose for models. Users can register and login using JWT authentication. Protected routes require a valid token. The system manages customers and invoices. Customers can be created, searched, updated, and deleted. Invoices are linked to customers through MongoDB ObjectId references. The project is organized into routes, controllers, models, middleware, config, and the main server file.

