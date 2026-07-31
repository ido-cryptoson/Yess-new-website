# Tally Form Integration Guide

## Overview
The website now uses Tally.so forms for lead capture. All "Get Started" buttons trigger a modal popup with your custom Tally form.

## Current Setup
- **Form ID**: `wQBxLd` (placeholder - replace with your own)
- **Layout**: Modal popup
- **Width**: 600px
- **Animation**: Wave emoji 👋

## How to Customize with Your Own Form

### Step 1: Create Your Tally Form
1. Go to [Tally.so](https://tally.so)
2. Create a new form
3. Add the fields you need to collect:
   - Name
   - Email
   - Company Name
   - Website URL (if they have one)
   - Phone Number
   - Project Type (dropdown: New Website, Redesign, Landing Page, etc.)
   - Budget Range
   - Timeline
   - Additional Requirements (text area)

### Step 2: Get Your Form ID
1. In Tally, go to your form settings
2. Click on "Share" or "Embed"
3. Look for the form ID in the embed code (format: `wQBxLd` - alphanumeric string)
4. Copy this ID

### Step 3: Update the Website
Replace all instances of `wQBxLd` in `index.html` with your form ID:

```bash
# Find and replace (run from project root)
sed -i 's/wQBxLd/YOUR_FORM_ID/g' index.html
```

Or manually update in these locations:
- Line ~723: Hero CTA button
- Line ~709: Header button
- Line ~896: Final CTA button

### Step 4: Customize Form Appearance (Optional)

Current button attributes:
```html
data-tally-open="wQBxLd"           <!-- Your form ID -->
data-tally-layout="modal"          <!-- Display as popup -->
data-tally-width="600"             <!-- Modal width in pixels -->
data-tally-emoji-text="👋"         <!-- Welcome emoji -->
data-tally-emoji-animation="wave"  <!-- Animation type -->
```

Available options:
- **Layout**: `modal` (popup), `default` (full page), `inline` (embedded)
- **Width**: Any number (pixels) - recommended 400-800
- **Emoji**: Any emoji character
- **Animation**: `wave`, `tada`, `hearts`, `none`

### Step 5: Test the Integration
1. Open the website
2. Click any "Get Started" button
3. Verify the form opens in a modal
4. Submit a test entry
5. Check that data appears in your Tally dashboard

## Tally Form Recommendations

### Essential Fields for Website Building
```
1. Contact Information
   - Full Name* (required)
   - Email* (required)
   - Phone Number

2. Business Information
   - Company Name*
   - Current Website URL (if any)
   - Industry (dropdown)

3. Project Details
   - Project Type* (dropdown: New Site, Redesign, Landing Page, etc.)
   - Number of Pages Needed
   - Key Features Required (checkboxes: Blog, E-commerce, Contact Forms, etc.)
   - Budget Range* (dropdown: $2k-5k, $5k-10k, $10k-20k, $20k+)
   - Preferred Timeline* (dropdown: ASAP, 1-2 months, 2-3 months, Flexible)

4. Design Preferences
   - Design Style (checkboxes: Modern, Minimal, Bold, Corporate, Creative)
   - Reference Websites (text field for URLs they like)
   - Brand Colors (if they have them)

5. Additional Information
   - Specific Requirements (text area)
   - How did you hear about us? (dropdown)
```

### Tally Pro Tips
- Enable email notifications for new submissions
- Set up auto-response emails to confirm receipt
- Use conditional logic to show/hide fields based on answers
- Add file upload for logos or brand guidelines
- Enable partial submissions to capture leads who don't complete

## Integration Features

### Current Implementation
✅ Modal popup (better UX than full-page forms)
✅ Consistent CTAs across all sections
✅ Mobile-responsive
✅ No page refresh required
✅ Professional appearance with emoji animation

### Advanced Options (Optional)
You can customize further by:
- Adding `data-tally-hide-title="1"` to hide form title
- Using `data-tally-align-left="1"` for left-aligned layout
- Adding `data-tally-overlay="1"` for darker background
- Setting `data-tally-auto-close="3000"` to auto-close after submission

## Testing Checklist
- [ ] Form opens when clicking "Get Started" buttons
- [ ] Form displays correctly on desktop
- [ ] Form displays correctly on mobile
- [ ] All fields are accessible and working
- [ ] Form submission works
- [ ] Confirmation message appears
- [ ] Data appears in Tally dashboard
- [ ] Email notifications are received (if enabled)

## Support
- **Tally Documentation**: https://tally.so/help
- **Embed Guide**: https://tally.so/help/embed-forms
- **Form ID Location**: Tally Dashboard > Your Form > Share/Embed

---

**Next Steps:**
1. Create your Tally form with the fields you need
2. Replace `wQBxLd` with your actual form ID
3. Test the integration
4. Customize the appearance if needed
5. Set up email notifications in Tally

Good luck with your lead capture! 🚀
