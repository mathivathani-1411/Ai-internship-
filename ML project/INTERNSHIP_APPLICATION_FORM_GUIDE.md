# Multi-Step Internship Application Form - Integration Guide

## Overview

A new multi-step internship application form has been implemented with validation at each step. Students and Job Seekers must complete all fields in each step before proceeding to the next.

## Features

- **3-Step Process:**
  1. **Profile Details** - Personal info (name, email, phone, location, skills, interests)
  2. **Academic Details** - Education background (education level, college, year, CGPA, specialization)
  3. **Documents** - Resume upload and cover letter

- **Field Validation** - All required fields must be filled before proceeding
- **Error Handling** - Clear error messages for invalid/missing fields
- **Progress Indication** - Visual progress bar showing current step
- **File Upload** - Resume and optional additional documents

## File Locations

- **Component**: `frontend/src/components/InternshipApplicationForm.jsx`
- **Page**: `frontend/src/pages/ApplyInternship.jsx`
- **Routes**: Updated in `frontend/src/routes/AppRoutes.jsx`

## Routes Available

### For Students

```
/student/apply/:internshipId
```

### For Job Seekers

```
/job-seeker/apply/:internshipId
```

## How to Add "Apply" Buttons on Internship Listings

### Example 1: Update Recommendations Page

In your `Recommendations.jsx` or similar internship listing page, add an Apply button:

```jsx
import { useNavigate } from "react-router-dom";

const InternshipCard = ({ internship, role }) => {
  const navigate = useNavigate();

  const handleApply = () => {
    navigate(`/${role}/apply/${internship._id}`);
  };

  return (
    <div className="card p-6">
      <h3 className="text-xl font-bold">{internship.title}</h3>
      <p className="text-gray-600">{internship.company}</p>
      <p className="text-sm text-gray-500 mt-2">{internship.duration}</p>

      <button
        onClick={handleApply}
        className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
      >
        Apply Now
      </button>
    </div>
  );
};

export default InternshipCard;
```

### Example 2: Using in StudentDashboard or Job Seeker Dashboard

When displaying recommended internships, add the apply button:

```jsx
<button
  onClick={() => navigate(`/${role}/apply/${recommendation._id}`)}
  className="btn-primary mt-4"
>
  Apply Now
</button>
```

## Form Validation Details

### Step 1: Profile Details (All Required)

- Full Name (text)
- Email (email validation)
- Phone Number (text)
- Location (text)
- Skills (comma-separated)
- Areas of Interest (comma-separated)

### Step 2: Academic Details (All Required)

- Education Level (dropdown: High School, Bachelor, Master, Diploma)
- College/University Name (text)
- Current Year of Study (dropdown: 1st-4th year)
- CGPA/GPA (number: 0-10)
- Specialization/Stream (text)
- Key Achievements (optional textarea)

### Step 3: Documents

- Resume (required - PDF or DOC)
- Cover Letter (required - textarea)
- Additional Documents (optional - any file type)

## Backend API Endpoint Required

The form submits to: `http://localhost:5000/api/applications/submit`

Expected request format:

```javascript
FormData {
  internshipId: string,
  // Profile Details
  fullName: string,
  email: string,
  phone: string,
  location: string,
  skills: string (comma-separated),
  interests: string (comma-separated),
  // Academic Details
  education: string,
  college: string,
  year: string,
  cgpa: number,
  specialization: string,
  achievements: string (optional),
  // Documents
  resume: File,
  coverLetter: string,
  additionalDocuments: File (optional)
}
```

## Component Usage Example

```jsx
import ApplyInternship from "../pages/ApplyInternship";

// In your route definition
<Route
  path="/student/apply/:internshipId"
  element={
    <PrivateRoute allowedRole="student">
      <ApplyInternship role="student" />
    </PrivateRoute>
  }
/>;
```

## Styling

The form uses Tailwind CSS classes and integrates with your existing design system:

- Primary color: `blue-600`
- Secondary colors: Uses gray palette
- Responsive design: Works on mobile and desktop
- Icons from: `lucide-react`

## Error Handling

- Displays field-level error messages
- Shows submit errors in banner
- Disables buttons during submission
- Validates CGPA format (must be 0-10)
- Supports PDF and DOC file format for resume

## Success Flow

After successful submission:

1. Shows success message for 2 seconds
2. Redirects to dashboard
3. User can view their application in the Application Tracker

## To Modify Validation Rules

Edit the `validateStep()` function in `InternshipApplicationForm.jsx` to change:

- Required vs optional fields
- Field validation logic
- Error messages

## To Customize Styling

The component uses inline Tailwind classes. You can customize:

- Colors (update `bg-blue-600`, `text-blue-600`, etc.)
- Spacing (adjust `px-4`, `py-2`, etc.)
- Border radius (update `rounded-lg`, etc.)

## Notes

- All form data is validated before proceeding to next step
- Users cannot skip steps
- Form data is preserved when navigating between steps
- File uploads are only processed on final submission
