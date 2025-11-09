# OJS Clone - Open Journal Systems Management Platform

A full-stack Next.js application that clones the core functionality of Open Journal Systems, built with Supabase for authentication and data management.

## Features

### Authentication
- Email and password authentication via Supabase Auth
- Role-based user system (Super Admin, Journal Admin, Author, Reviewer)
- Secure session management with middleware

### Role-Based Dashboards

#### Super Admin Dashboard
- System-wide statistics (journals, users, articles, submissions)
- Journal management
- User management
- System settings

#### Journal Admin Dashboard
- Article management with CRUD operations
- Reviewer assignment and management
- Author management
- Review tracking
- Status-based article filtering

#### Author Dashboard
- Submission management
- Create new article submissions
- Track submission status
- View review comments

#### Reviewer Dashboard
- View assigned articles for review
- Submit peer reviews with comments
- Track review deadlines
- Status indicators (pending, completed, overdue)

### Database Schema

#### Tables
- **users** - User profiles with roles
- **journals** - Journal publications
- **articles** - Submitted articles
- **submissions** - Author submissions
- **reviews** - Peer review assignments and feedback

#### Security
- Row Level Security (RLS) on all tables
- Role-based access control
- Automatic user creation on signup
- Session-based authentication

## Getting Started

### Prerequisites
- Node.js 16+
- Supabase project with PostgreSQL database

### Installation

1. **Install dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

2. **Set up environment variables:**
   Create a `.env.local` file:
   \`\`\`
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   \`\`\`

3. **Run database setup scripts:**
   Execute these SQL scripts in your Supabase database:
   - `scripts/001_create_tables.sql`
   - `scripts/002_rls_policies.sql`
   - `scripts/003_create_user_trigger.sql`

4. **Start the development server:**
   \`\`\`bash
   npm run dev
   \`\`\`

5. **Open browser:**
   Navigate to `http://localhost:3000`

## Project Structure

\`\`\`
app/
  ├── page.tsx                 # Root redirect to dashboard
  ├── auth/
  │   ├── login/page.tsx
  │   ├── sign-up/page.tsx
  │   └── sign-up-success/page.tsx
  └── dashboard/
      ├── super_admin/
      ├── journal_admin/
      ├── author/
      └── reviewer/

components/
  └── dashboard/
      ├── sidebar.tsx          # Navigation sidebar
      ├── header.tsx           # Page headers
      ├── stat-card.tsx        # Statistics cards
      ├── articles-table.tsx
      ├── reviews-table.tsx
      ├── submissions-table.tsx
      ├── submission-form.tsx

lib/
  └── supabase/
      ├── client.ts           # Browser Supabase client
      ├── server.ts           # Server Supabase client
      └── middleware.ts       # Session management

scripts/
  ├── 001_create_tables.sql
  ├── 002_rls_policies.sql
  └── 003_create_user_trigger.sql
\`\`\`

## Key Workflows

### User Registration
1. User signs up with email, password, name, and role
2. Supabase Auth creates the user
3. Trigger automatically creates a user profile in the `users` table
4. Email confirmation is sent (if enabled)
5. User is redirected to login after confirmation

### Author Submission Workflow
1. Author logs in
2. Navigates to "My Submissions"
3. Creates a new submission with title, abstract, keywords
4. Submission is stored in the `submissions` table
5. Author can track submission status in their dashboard

### Review Assignment Workflow
1. Journal Admin creates an article entry
2. Journal Admin assigns reviewers by creating review records
3. Reviewer receives the review in their dashboard
4. Reviewer submits review comments
5. System updates review status to "completed"

## Security Considerations

- **Row Level Security**: All database tables have RLS enabled
- **Authentication**: Only authenticated users can access protected routes
- **Authorization**: Each role has access only to relevant data and features
- **Session Management**: Middleware refreshes sessions and manages cookies
- **Email Verification**: Users must verify email before role is activated

## Development Notes

### Adding New Features

1. **Database Changes**: Create new SQL migrations in `/scripts`
2. **Components**: Create reusable components in `/components`
3. **Pages**: Add new pages following the dashboard structure
4. **RLS**: Always add appropriate Row Level Security policies
5. **Testing**: Test with different user roles to ensure access control

### Common Tasks

**Adding a new role:**
1. Update the role check in `users` table constraint
2. Add RLS policies for the new role
3. Create new dashboard layout
4. Add navigation items in sidebar component

**Creating a new dashboard feature:**
1. Add database table with RLS
2. Create client/server components
3. Add page in appropriate dashboard folder
4. Add route to sidebar navigation

## Deployment

1. Push code to GitHub
2. Connect project to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy on push to main branch

## License

This project is open source and available under the MIT License.
