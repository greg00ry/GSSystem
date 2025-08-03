# Technical Service Management System

A Next.js application for managing technical service requests and inventory management.

## Features

- Service Request Management
  - Submit and track service requests
  - Assign technicians to requests
  - Monitor request status and progress

- Inventory Management
  - Track parts and equipment inventory
  - Manage stock levels
  - Record parts usage per service request

## Tech Stack

- Next.js with TypeScript
- Tailwind CSS for styling
- MongoDB for data persistence
- React Hooks for state management

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env.local` file and add your MongoDB connection string:
   ```
   MONGODB_URI=your_mongodb_connection_string
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

- `src/app/` - App Router pages and layouts
- `src/components/` - Reusable React components
- `src/lib/` - Utility functions and database connection
- `src/models/` - MongoDB models and schemas
