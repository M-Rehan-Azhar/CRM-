# Frontend Explanation for Viva

This frontend is the user interface of the CRM project. It is built with Next.js, React, CSS, and a few helper libraries.

The frontend allows users to register, login, view the dashboard, manage customers, generate invoices, download invoice PDFs, and use a small CRM chatbot. It communicates with the backend API using HTTP requests.

## Frontend Folder Structure

```text
frontend/
  app/
    customers/
      [id]/
        edit/
          page.js
      new/
        page.js
      page.js
    dashboard/
      page.js
    invoices/
      page.js
    login/
      page.js
    register/
      page.js
    globals.css
    layout.js
    not-found.js
    page.js
  components/
    AppShell.js
    Chatbot.js
    CustomerForm.js
    CustomerTable.js
    InvoicePageClient.js
    ProtectedRoute.js
    Providers.js
    StatCard.js
  context/
    AuthContext.js
  lib/
    api.js
  next.config.js
  package-lock.json
  package.json
```

## Main Flow of the Frontend

1. `app/layout.js` is the root layout of the Next.js app.
2. `layout.js` imports global CSS and wraps the whole app with `Providers`.
3. `Providers.js` adds `AuthProvider` and toast notifications.
4. `AuthContext.js` stores login state, user data, token handling, login, register, and logout functions.
5. `lib/api.js` is used by pages and components to call the backend API.
6. Public pages like `/`, `/login`, and `/register` are available without login.
7. Protected pages like `/dashboard`, `/customers`, and `/invoices` use `ProtectedRoute`.
8. `AppShell.js` provides the sidebar layout, navigation, logout button, and chatbot for protected pages.

## `app/layout.js`

### Purpose

`layout.js` is the root layout file in the Next.js App Router. It wraps every page in the frontend.

### What It Does

It imports:

- `globals.css` for all styling.
- `Providers` to give the whole app access to authentication context and toast notifications.

It also defines metadata:

```js
export const metadata = {
  title: "CRM System",
  description: "Customer Relationship Management system built with MERN and Next.js"
};
```

This metadata is used by the browser and search engines.

### Viva Answer

`app/layout.js` is the main layout of the frontend. It loads global CSS, sets page metadata, and wraps all pages inside the `Providers` component so authentication and toast notifications work throughout the app.

## `app/page.js`

### Purpose

`app/page.js` is the homepage of the website. In Next.js App Router, `app/page.js` represents the `/` route.

### What It Shows

It shows a hero section with:

- Project title.
- Short description.
- Login button.
- Create Account button.

### Navigation

It uses Next.js `Link` to navigate without a full page reload:

```js
<Link href="/login">Login</Link>
<Link href="/register">Create Account</Link>
```

### Viva Answer

`app/page.js` is the landing page of the CRM frontend. It introduces the CRM system and provides navigation links to login or create an account.

## `app/login/page.js`

### Purpose

This file creates the login page at `/login`.

### Why It Uses `"use client"`

The file uses React state, form handling, toast messages, and router navigation. These features run in the browser, so the component must be a client component.

### Important Hooks

- `useState` stores form data and loading state.
- `useRouter` redirects the user after login.
- `useAuth` gets the login function from `AuthContext`.

### Login Flow

1. User enters email and password.
2. `handleChange` updates the form state.
3. `handleSubmit` prevents page refresh.
4. The page calls `login(formData)` from `AuthContext`.
5. `AuthContext` calls the backend `/auth/login` API.
6. If login succeeds, token is saved in `localStorage`.
7. User is redirected to `/dashboard`.
8. Toast message shows success or error.

### Viva Answer

`login/page.js` displays the login form. It collects email and password, calls the login function from `AuthContext`, stores the token through the context logic, shows a toast message, and redirects the user to the dashboard after successful login.

## `app/register/page.js`

### Purpose

This file creates the register page at `/register`.

### What It Does

It collects:

- Name
- Email
- Password

It uses `minLength={6}` for password validation on the frontend.

### Register Flow

1. User fills the register form.
2. `handleSubmit` calls `register(formData)` from `AuthContext`.
3. `AuthContext` sends data to `/auth/register`.
4. Backend creates the user and returns token plus user data.
5. Token is stored in `localStorage`.
6. User is redirected to `/dashboard`.

### Viva Answer

`register/page.js` allows a new user to create an account. It sends name, email, and password to the backend through `AuthContext`. If registration is successful, the user is logged in and sent to the dashboard.

## `app/dashboard/page.js`

### Purpose

This file creates the dashboard page at `/dashboard`.

### Protection

The page is wrapped in:

```js
<ProtectedRoute>
  <AppShell>
    ...
  </AppShell>
</ProtectedRoute>
```

This means only logged-in users can access it.

### What It Fetches

It loads:

- Customers from `/customers`
- Invoices from `/invoices`

It uses `Promise.all()` to load both at the same time:

```js
const [customerResponse, invoiceResponse] = await Promise.all([
  api.get("/customers"),
  api.get("/invoices")
]);
```

### What It Displays

It displays statistic cards for:

- Total customers
- Leads
- Active customers
- Inactive customers
- Total invoices

It also displays the five most recent customers.

### Viva Answer

`dashboard/page.js` is the main protected dashboard. It fetches customers and invoices from the backend, calculates totals, shows statistic cards, and displays recent customers. It uses `ProtectedRoute` for authentication and `AppShell` for the sidebar layout.

## `app/customers/page.js`

### Purpose

This file creates the customers listing page at `/customers`.

### What It Stores in State

- `customers`: customer list from backend.
- `search`: search input value.
- `status`: selected filter value.
- `loading`: loading state.

### Customer Loading

The function `loadCustomers` calls:

```js
api.get("/customers", { search, status });
```

This sends search and status as query parameters to the backend.

### Search Delay

The page uses:

```js
setTimeout(loadCustomers, 250);
```

This waits 250 milliseconds before loading customers. It prevents an API request on every instant keystroke.

### Delete Flow

1. User clicks delete.
2. Browser confirmation appears.
3. If confirmed, frontend calls `api.delete`.
4. Backend deletes the customer.
5. Customer list reloads.
6. Toast message shows success or error.

### Viva Answer

`customers/page.js` displays all customers. It supports searching by name, filtering by status, deleting customers, and navigating to add or edit customer pages. It calls the backend customer APIs through `lib/api.js`.

## `app/customers/new/page.js`

### Purpose

This file creates the add customer page at `/customers/new`.

### What It Uses

It uses:

- `ProtectedRoute` to require login.
- `AppShell` for layout.
- `CustomerForm` for the actual form UI.
- `api.post("/customers", formData)` to create a customer.

### Create Flow

1. User fills the customer form.
2. `CustomerForm` sends form data to `handleCreate`.
3. `handleCreate` sends POST request to `/customers`.
4. On success, a toast appears.
5. User is redirected back to `/customers`.

### Viva Answer

`customers/new/page.js` is used to create a new customer. It reuses the `CustomerForm` component and sends the form data to the backend using a POST request.

## `app/customers/[id]/edit/page.js`

### Purpose

This file creates the dynamic edit customer page.

The route is:

```text
/customers/:id/edit
```

In Next.js, `[id]` means the folder is dynamic. It can match any customer id.

### Important Hooks

- `useParams` gets the customer id from the URL.
- `useRouter` redirects the user.
- `useEffect` loads the customer when the page opens.

### Edit Flow

1. Get the customer id from the URL.
2. Fetch customer data using `api.get`.
3. Pass the customer as `initialCustomer` to `CustomerForm`.
4. User edits the form.
5. `handleUpdate` sends PUT request to `/customers/:id`.
6. On success, user goes back to `/customers`.

### Viva Answer

`customers/[id]/edit/page.js` is a dynamic page for editing a customer. It reads the customer id from the URL, fetches that customer from the backend, fills the form with existing data, and updates the customer using a PUT request.

## `app/invoices/page.js`

### Purpose

This file creates the invoices route at `/invoices`.

### Why It Uses `Suspense`

The invoice client component uses `useSearchParams`, which reads query parameters from the URL. Wrapping it in `Suspense` provides a loading fallback while the client-side search parameter logic is prepared.

### Viva Answer

`invoices/page.js` is the route file for invoices. It renders `InvoicePageClient` inside `Suspense` because the invoice module uses client-side search parameters.

## `app/not-found.js`

### Purpose

This file creates the custom 404 page.

### What It Shows

It shows:

- 404 heading.
- Page not found message.
- Button to go home.
- Button to go to dashboard.

### Viva Answer

`not-found.js` is the custom 404 page. Next.js shows it when the user visits a route that does not exist.

## `components/Providers.js`

### Purpose

`Providers.js` wraps the application with global providers.

### What It Provides

It wraps children with:

```js
<AuthProvider>
  {children}
  <Toaster position="top-right" />
</AuthProvider>
```

This gives all pages access to authentication data and enables toast notifications.

### Viva Answer

`Providers.js` provides global frontend features. It wraps the app with `AuthProvider` for authentication state and adds `Toaster` so toast messages can appear anywhere in the app.

## `context/AuthContext.js`

### Purpose

`AuthContext.js` manages authentication state for the frontend.

### State Variables

- `user`: current logged-in user.
- `loading`: tells whether the app is still checking login status.

### Why Context Is Used

Authentication data is needed in many files, such as login, dashboard, protected route, app shell, and chatbot. React Context avoids passing user data manually through props.

### Login Session Check

When the app loads, `useEffect` checks if `crm_token` exists in `localStorage`.

If a token exists, it calls:

```js
api.get("/auth/me");
```

This verifies the token with the backend and loads the current user.

If the token is invalid, it removes the token and clears the user.

### Register Function

`register(formData)` sends user data to `/auth/register`, saves the returned token in `localStorage`, and stores the returned user in state.

### Login Function

`login(formData)` sends user data to `/auth/login`, saves the returned token in `localStorage`, and stores the returned user in state.

### Logout Function

`logout()` removes the token from `localStorage` and sets user to `null`.

### Viva Answer

`AuthContext.js` manages the logged-in user globally. It checks saved tokens, verifies the user using `/auth/me`, handles login, registration, and logout, and makes authentication data available through the `useAuth` hook.

## `lib/api.js`

### Purpose

`api.js` is the central API helper for calling the backend.

### API URL

```js
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
```

This means the frontend uses `NEXT_PUBLIC_API_URL` if available. Otherwise, it calls the local backend at `http://localhost:5000/api`.

### Token Handling

`getToken()` reads the token from `localStorage`:

```js
localStorage.getItem("crm_token");
```

If a token exists, it adds:

```text
Authorization: Bearer token
```

to the request headers.

### Query Parameters

`buildUrl(path, params)` adds query parameters like search and status to the URL.

Example:

```js
api.get("/customers", { search: "Ali", status: "Active" });
```

becomes something like:

```text
http://localhost:5000/api/customers?search=Ali&status=Active
```

### Request Helper

The `request` function:

1. Gets the token.
2. Builds headers.
3. Sends the fetch request.
4. Converts response to JSON.
5. Throws an error if response is not successful.
6. Returns response data if successful.

### Exported API Methods

```js
api.get(path, params)
api.post(path, body)
api.put(path, body)
api.delete(path)
```

### Viva Answer

`lib/api.js` centralizes backend API calls. It automatically adds JSON headers, attaches the JWT token if available, supports query parameters, handles JSON responses, and throws errors when backend requests fail.

## `components/ProtectedRoute.js`

### Purpose

`ProtectedRoute.js` prevents unauthenticated users from accessing private pages.

### How It Works

It reads `user` and `loading` from `useAuth()`.

If authentication is still loading, it shows:

```text
Checking login session...
```

If loading is finished and there is no user, it redirects to `/login`:

```js
router.replace("/login");
```

If a user exists, it renders the protected page.

### Viva Answer

`ProtectedRoute.js` protects private pages. It checks the global auth state. If the user is not logged in, it redirects to login. If the user is logged in, it displays the page content.

## `components/AppShell.js`

### Purpose

`AppShell.js` provides the main layout for logged-in pages.

### What It Contains

- Sidebar.
- CRM brand.
- Navigation links.
- Active link highlighting.
- Logout button.
- Main content area.
- Chatbot.

### Navigation Links

The sidebar contains links for:

- Dashboard
- Customers
- Add Customer
- Invoices

### Active Link

`usePathname()` is used to check the current URL and apply the active class to the matching link.

### Logout

When logout is clicked:

1. `logout()` is called from `AuthContext`.
2. Token is removed.
3. User is redirected to `/login`.

### Viva Answer

`AppShell.js` is the shared layout for protected pages. It shows the sidebar navigation, handles logout, displays page content, highlights the active route, and includes the chatbot.

## `components/CustomerForm.js`

### Purpose

`CustomerForm.js` is a reusable form component for both adding and editing customers.

### Reusability

It is used in:

- `customers/new/page.js`
- `customers/[id]/edit/page.js`

For adding, it starts with empty values. For editing, it receives `initialCustomer`.

### Form Fields

The form includes:

- Name
- Email
- Phone
- Company
- Status
- Address
- Notes

### `cleanCustomer`

`cleanCustomer` converts a customer object into safe form values. If a field is missing, it uses an empty string or default status.

### Submit Flow

1. User changes input.
2. `handleChange` updates local state.
3. User submits.
4. `handleSubmit` calls the `onSubmit` function passed by the parent page.

### Viva Answer

`CustomerForm.js` is a reusable customer form. It manages form state and sends the completed form data to a parent function. This allows the same form to be used for both creating and updating customers.

## `components/CustomerTable.js`

### Purpose

`CustomerTable.js` displays customers in a table.

### What It Shows

For each customer, it shows:

- Name
- Email
- Phone
- Company
- Status badge
- Address
- Action buttons

### Actions

Each row has:

- Edit button
- Invoice button
- Delete button

The invoice button links to:

```text
/invoices?customer=customer_id
```

This opens the invoice page with that customer already selected.

### Empty State

If no customers exist, it shows:

```text
No customers found.
```

### Viva Answer

`CustomerTable.js` displays customer records in a table. It provides edit, invoice, and delete actions. It also shows an empty message when no customers are available.

## `components/InvoicePageClient.js`

### Purpose

`InvoicePageClient.js` contains the main invoice generation feature.

### Why It Is a Client Component

It uses:

- State
- Effects
- Search parameters
- Toast messages
- PDF generation
- Browser download

So it must run in the browser.

### Main State Variables

- `customers`: list of customers from backend.
- `invoices`: list of invoices from backend.
- `createdInvoice`: invoice just created by the user.
- `loading`: page loading state.
- `saving`: invoice generation loading state.
- `formData`: selected customer and invoice input fields.

### Reading Query Parameters

```js
const selectedCustomerId = searchParams.get("customer") || "";
```

This allows a URL like:

```text
/invoices?customer=123
```

to automatically select a customer.

### Loading Data

It loads customers and invoices together:

```js
Promise.all([
  api.get("/customers"),
  api.get("/invoices")
]);
```

### `useMemo`

`useMemo` is used to calculate:

- The selected customer.
- The selected customer's existing invoice.

This avoids recalculating unnecessarily on every render.

### Creating an Invoice

When the invoice form is submitted:

1. It converts amount to a number.
2. Adds the current date.
3. Sends POST request to `/invoices`.
4. Saves the created invoice in state.
5. Adds it to the invoice list.
6. Shows a success toast.

### PDF Download

It uses `jsPDF` to generate a PDF invoice in the browser.

The PDF includes:

- Invoice title.
- CRM system name.
- Invoice id.
- Date.
- Customer details.
- Service details.
- Amount.
- Summary.
- Footer text.

Then it downloads the PDF using:

```js
doc.save(...)
```

### Viva Answer

`InvoicePageClient.js` handles invoice generation. It loads customers and invoices, allows selecting a customer, creates a new invoice through the backend, previews invoice details, and uses jsPDF to download the invoice as a PDF.

## `components/StatCard.js`

### Purpose

`StatCard.js` is a small reusable component for dashboard statistics.

### Props

It receives:

- `label`: title of the statistic.
- `value`: number to show.
- `icon`: icon component.

### Viva Answer

`StatCard.js` displays one dashboard statistic with an icon, label, and value. It is reused for total customers, leads, active customers, inactive customers, and invoices.

## `components/Chatbot.js`

### Purpose

`Chatbot.js` creates a small command-based CRM chatbot.

### What It Stores in State

- `open`: whether the chatbot panel is open.
- `text`: current input text.
- `customers`: loaded customer data.
- `messages`: chat messages shown in the panel.

### Loading Customers

When the chatbot opens, it calls:

```js
api.get("/customers");
```

This allows it to answer customer-related commands.

### Supported Commands

- `help`
- `show customers`
- `add customer`
- `generate invoice`
- `dashboard`
- `status`
- `logout`

### Navigation Commands

For commands like `add customer`, `generate invoice`, and `dashboard`, it uses `router.push()` to navigate.

### Logout Command

For `logout`, it calls `logout()` from `AuthContext` and redirects to `/login`.

### Viva Answer

`Chatbot.js` is a simple command-based assistant for the CRM. It can show help, summarize customers, navigate to pages, show customer status counts, and logout the user. It uses predefined commands instead of AI.

## `app/globals.css`

### Purpose

`globals.css` contains all global styling for the frontend.

### What It Styles

It styles:

- Root CSS variables.
- Body background and font.
- Buttons.
- Forms.
- Auth cards.
- Sidebar.
- Dashboard cards.
- Customer table.
- Status badges.
- Chatbot.
- Invoice preview.
- Mobile responsive layout.

### CSS Variables

The file defines colors using variables:

```css
:root {
  --bg: #070b13;
  --panel: rgba(17, 24, 39, 0.78);
  --text: #eef4ff;
  --muted: #94a3b8;
}
```

This makes colors easier to reuse and update.

### Responsive Design

Media queries are used to adjust layout for smaller screens. For example, the sidebar becomes a normal block and grids become one column on mobile.

### Viva Answer

`globals.css` contains the complete design of the frontend. It defines colors, layout, buttons, forms, tables, cards, badges, chatbot styling, and responsive behavior for mobile screens.

## `next.config.js`

### Purpose

`next.config.js` is the configuration file for Next.js.

### Current Setup

The project currently uses an empty config:

```js
const nextConfig = {};
```

This means the default Next.js settings are being used.

### Viva Answer

`next.config.js` is used to customize Next.js behavior. In this project it is empty, so the app uses default Next.js configuration.

## `package.json`

### Purpose

`package.json` describes the frontend project, scripts, and dependencies.

### Important Scripts

```json
"dev": "next dev",
"build": "next build",
"start": "next start",
"lint": "next lint"
```

- `npm run dev` starts the development server.
- `npm run build` creates a production build.
- `npm start` starts the production server after building.
- `npm run lint` runs linting if configured.

### Dependencies

- `next`: React framework used for routing and rendering.
- `react`: library for building UI components.
- `react-dom`: renders React into the browser DOM.
- `lucide-react`: icon library.
- `react-hot-toast`: toast notifications.
- `jspdf`: generates PDF invoices in the browser.

### Viva Answer

`package.json` stores frontend project information, scripts, and dependencies. It tells npm how to run the Next.js app and which packages are required.

## `package-lock.json`

### Purpose

`package-lock.json` locks the exact installed versions of frontend packages.

### Viva Answer

`package-lock.json` records exact dependency versions so the project installs consistently on different computers.

## Important Frontend Concepts

### What Is Next.js?

Next.js is a React framework. It provides routing, layouts, server-side features, client components, and production build tools.

### What Is the App Router?

The App Router is Next.js routing based on the `app` folder. Each `page.js` file becomes a route.

Examples:

- `app/page.js` becomes `/`
- `app/login/page.js` becomes `/login`
- `app/customers/page.js` becomes `/customers`
- `app/customers/[id]/edit/page.js` becomes `/customers/:id/edit`

### What Is a Client Component?

A client component is a component that runs in the browser. It uses `"use client"` at the top. It is needed for React hooks like `useState`, `useEffect`, `useRouter`, `useSearchParams`, localStorage, and browser events.

### What Is `useState`?

`useState` stores changing data inside a component, such as form data, loading state, customers, invoices, and chatbot messages.

### What Is `useEffect`?

`useEffect` runs side effects after rendering, such as loading data from the backend when a page opens.

### What Is `useRouter`?

`useRouter` allows programmatic navigation. For example, after login, the app uses `router.push("/dashboard")`.

### What Is `useParams`?

`useParams` reads dynamic route values. In the edit customer page, it reads the customer id from `/customers/[id]/edit`.

### What Is `useSearchParams`?

`useSearchParams` reads query parameters from the URL. In the invoice page, it reads the customer id from `/invoices?customer=...`.

### What Is React Context?

React Context shares data globally without passing props through every component. This project uses `AuthContext` to share user data and auth functions.

### What Is `localStorage`?

`localStorage` stores data in the browser. This project stores the JWT token as `crm_token` so the user session can continue after page refresh.

### What Are Toast Messages?

Toast messages are small notifications. This project uses `react-hot-toast` for success and error messages.

### What Is `jsPDF`?

`jsPDF` is a library that creates PDF files in the browser. This project uses it to download invoice PDFs.

## Complete Frontend Route Summary

| Route | File | Protected | Purpose |
| --- | --- | --- | --- |
| `/` | `app/page.js` | No | Homepage |
| `/login` | `app/login/page.js` | No | Login page |
| `/register` | `app/register/page.js` | No | Register page |
| `/dashboard` | `app/dashboard/page.js` | Yes | Dashboard with statistics |
| `/customers` | `app/customers/page.js` | Yes | Customer list, search, filter, delete |
| `/customers/new` | `app/customers/new/page.js` | Yes | Add customer |
| `/customers/:id/edit` | `app/customers/[id]/edit/page.js` | Yes | Edit customer |
| `/invoices` | `app/invoices/page.js` | Yes | Invoice generation |
| Unknown route | `app/not-found.js` | No | Custom 404 page |

## Frontend and Backend Connection

The frontend calls the backend through `lib/api.js`.

Examples:

```js
api.post("/auth/login", formData);
api.get("/customers", { search, status });
api.post("/customers", formData);
api.put(`/customers/${customerId}`, formData);
api.delete(`/customers/${customerId}`);
api.post("/invoices", invoiceData);
```

The backend base URL is:

```js
process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
```

Protected requests include the JWT token in the `Authorization` header.

## Short Viva Summary

This frontend is a Next.js and React interface for the CRM system. It has public pages for home, login, and registration, and protected pages for dashboard, customers, and invoices. Authentication is managed globally using `AuthContext`, while `ProtectedRoute` prevents unauthenticated access. API calls are centralized in `lib/api.js`, which automatically attaches the JWT token. The dashboard shows statistics, the customer pages handle CRUD operations, and the invoice page creates invoices and downloads PDFs using jsPDF. Styling is handled globally through `globals.css`.

