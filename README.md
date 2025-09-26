# SmartRealty

A comprehensive Real Estate website built using the MERN stack (MongoDB, Express.js, React.js, and Node.js). This full-stack application provides a complete property management solution with the following key features:

### User Authentication

Allows users to register and log in securely.
Ensures that certain features, like adding listings or favoriting properties, are accessible only to authenticated users.

## CRUD Operations

### Create

Provides a comprehensive form that allows users to add new property listings. The form includes details such as property name, address, description, price, type (sale or rent), number of bedrooms, bathrooms, and additional amenities.

### Read

Displays property listings on the homepage and dedicated listings pages. Each listing showcases key information with links to view detailed property information.

### Update

Enables users to edit their own property listings. Includes robust validation to ensure data consistency and accuracy.

### Delete

Provides users with the option to delete their property listings with appropriate confirmation prompts.

### Search and Filters

Implements an advanced search functionality that allows users to search for properties based on keywords such as location, type, or price range.
Includes comprehensive filters for refining search results, enabling users to filter by property type, number of bedrooms, bathrooms, and other criteria.

### Image Upload

Enables users to upload multiple images for their property listings. Displays images in an elegant gallery or carousel format on the listing details page.

### User Dashboard

Provides a comprehensive user dashboard where users can manage their property listings, view favorite properties, and edit their profile information.

### Responsive Design

Features a fully responsive design that ensures accessibility and optimal user experience across various devices, including desktops, tablets, and mobile phones.

### Error Handling and Validation

Implements comprehensive error handling and validation on both server and client sides to ensure data integrity and provide a smooth user experience.

### Pagination

Implements efficient pagination for large numbers of listings to improve page load times and enhance the overall user experience.

## API Endpoints

The application provides the following RESTful API endpoints:

### User Routes

Sign-Up: `/api/user/signup` (POST)

Sign-In: `/api/user/signin` (POST)

Google Sign-In: `/api/user/google` (POST)

Sign-Out: `/api/user/signout` (GET)

Get User: `/api/user/:id` (GET)

Update User: `/api/user/update/:id` (POST)

Delete User: `/api/user/delete/:id` (DELETE)

Get User Listings: `/api/user/listings/:id` (GET)

### Listing Routes

Create Listings: `/api/listing/create` (POST)

Update Listings: `/api/listing/update/:id` (POST)

Delete Listings: `/api/listing/delete/:id` (DELETE)

Get Single Listing: `/api/listing/get/:id` (GET)

Get Listings: `/api/listing/get` (GET)
