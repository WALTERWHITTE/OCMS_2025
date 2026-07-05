# Role-Based Access Control (RBAC) Implementation

## Overview
This document describes the implementation of Role-Based Access Control (RBAC) for the Anime Character Management System (ACMS).

## Roles and Permissions

### 1. Guest User
- **Permissions**: View, like, comment, and follow
- **Restrictions**: Cannot create, edit, or delete characters
- **UI**: No "Add Character" button visible

### 2. Designer / Writer (Default)
- **Permissions**: All Guest permissions + create, edit, delete own characters
- **UI**: Full access to character management features

### 3. Studio Manager
- **Permissions**: All Designer/Writer permissions + chat with any user
- **UI**: "Message" button on user profiles and character cards
- **Special Features**: One-to-one chat functionality

### 4. System Administrator
- **Permissions**: All permissions + delete any content + create new admins/managers
- **UI**: Admin panel access, can delete any user's posts/comments
- **Special Features**: Admin registration page at `/admin/register`

## Implementation Details

### Backend Changes

#### 1. User Model Updates
- Added `Role` enum with values: `GUEST`, `DESIGNER`, `WRITER`, `STUDIO_MANAGER`, `SYSTEM_ADMIN`
- Added `role` field to User entity
- Maintained backward compatibility with existing `roles` Set<String>

#### 2. New Models
- **Message**: For chat functionality between Studio Managers and users
- **MessageRepository**: Handles conversation queries

#### 3. Controller Updates
- **UserController**: Added admin endpoints and message endpoints
- **AnimeCharacterController**: Added role-based access control for CRUD operations

#### 4. New Endpoints
```
POST /api/users/admin/createStudioManager
POST /api/users/admin/createSystemAdmin
POST /api/users/messages/send
GET /api/users/messages/conversation/{userName}
```

### Frontend Changes

#### 1. Registration Updates
- Added role dropdown with "Designer / Writer" and "Guest User" options
- Updated registration API call to include role

#### 2. New Components
- **AdminRegister**: Page for System Admins to create new users
- **ChatModal**: Chat interface for Studio Managers

#### 3. UI Updates
- **CharacterCard**: Role-based button visibility and permissions
- **Characters**: Hide "Add" button for Guest users, show user role
- **Profile**: Message button for Studio Managers
- **Navbar**: Admin link for System Administrators

#### 4. New Routes
- `/admin/register`: Admin panel for user creation

## Setup Instructions

### 1. Database Setup
Run the provided SQL script to create the first System Admin:
```sql
-- See create_admin.sql
```

### 2. Default Login Credentials
- **Username**: admin
- **Password**: admin123
- **Role**: System Administrator

### 3. Role Assignment
- New registrations default to "Designer" role
- Users can select "Guest User" during registration
- Only System Admins can create Studio Managers and other System Admins

## Security Features

### 1. Backend Validation
- All character CRUD operations check user roles
- Admin endpoints verify System Admin role
- Message endpoints verify Studio Manager/System Admin roles

### 2. Frontend Protection
- UI elements hidden based on user role
- Route protection for admin pages
- Role information included in JWT tokens

### 3. Permission Matrix

| Action | Guest | Designer | Writer | Studio Manager | System Admin |
|--------|-------|----------|--------|----------------|--------------|
| View Characters | ✅ | ✅ | ✅ | ✅ | ✅ |
| Like/Comment | ✅ | ✅ | ✅ | ✅ | ✅ |
| Follow Users | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create Characters | ❌ | ✅ | ✅ | ✅ | ✅ |
| Edit Own Characters | ❌ | ✅ | ✅ | ✅ | ✅ |
| Delete Own Characters | ❌ | ✅ | ✅ | ✅ | ✅ |
| Send Messages | ❌ | ❌ | ❌ | ✅ | ✅ |
| Delete Any Content | ❌ | ❌ | ❌ | ❌ | ✅ |
| Create Admins/Managers | ❌ | ❌ | ❌ | ❌ | ✅ |

## Usage Examples

### 1. Creating a Studio Manager (System Admin only)
1. Login as System Admin
2. Navigate to Admin panel via navbar
3. Select "Studio Manager" role
4. Fill in user details and submit

### 2. Studio Manager Chat
1. Login as Studio Manager
2. Visit any user's profile or character card
3. Click "Message" button
4. Send messages in the chat modal

### 3. Guest User Experience
1. Register with "Guest User" role
2. Browse characters (no Add button visible)
3. Like, comment, and follow other users
4. Cannot create or edit characters

## Technical Notes

- Role information is stored in JWT tokens for frontend access
- Backend validates roles on every protected endpoint
- Chat messages are stored in the database with timestamps
- UI components conditionally render based on user role
- Backward compatibility maintained with existing user data