# BD Games Bazar - Gaming Voucher Shop

A modern e-commerce platform for purchasing gaming vouchers with integrated wallet system and Uddokta Pay integration.

## Project Overview

BD Games Bazar is a complete gaming voucher marketplace that allows users to:
- Browse and purchase gaming vouchers for popular games
- Manage their wallet balance
- Track order history
- Receive instant digital delivery
- Pay using wallet balance or Uddokta Pay

## Technologies Used

This project is built with:

- **Frontend**: React 18, TypeScript, Vite
- **UI Framework**: shadcn-ui, Tailwind CSS
- **State Management**: React Query (TanStack Query)
- **Routing**: React Router v6
- **Animations**: Framer Motion
- **Backend**: Supabase (Database, Authentication, Edge Functions)
- **Payment Processing**: Uddokta Pay Integration
- **Deployment**: Vercel

## Features

### User Features
- User authentication (Sign up/Login)
- Wallet management system
- Browse gaming products and variants
- Purchase vouchers with instant delivery
- Order history tracking
- Voucher code management
- Responsive design for all devices

### Admin Features
- Product management
- Category and category section management
- Order management
- User management
- Voucher code management
- Payment tracking
- Wallet balance adjustments
- API setup for Uddokta Pay integration

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Supabase account
- Uddokta Pay merchant account

## Getting Started

### Installation

```bash
# Clone the repository
git clone <YOUR_REPOSITORY_URL>
cd bd-games-bazar

# Install dependencies
npm install

# Set up environment variables
# Copy .env.example to .env and fill in your Supabase credentials
cp .env.example .env
```

### Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Development

```bash
# Start the development server
npm run dev

# Build for production
npm run build

# Preview the production build
npm run preview
```

## Deployment

### Deploy to Vercel

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Deploy to Vercel**
   - Go to [Vercel](https://vercel.com)
   - Sign up or log in to your account
   - Click "New Project"
   - Import your GitHub repository
   - Configure the project:
     - Framework Preset: Vite
     - Build Command: `npm run build`
     - Output Directory: `dist`
     - Install Command: `npm install`
   - Add environment variables:
     - `VITE_SUPABASE_URL` = your Supabase URL
     - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
   - Click "Deploy"

### Deploy using Lovable

Simply visit the [Lovable Project](https://lovable.dev/projects/9f36294b-8ad0-4b57-b31f-93e80a5b891e) and click on Share -> Publish.

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── admin/          # Admin dashboard components
│   ├── ui/             # shadcn-ui components
│   └── ...             # Other shared components
├── pages/              # Page components
├── integrations/       # External service integrations
├── lib/                # Utility functions and helpers
├── hooks/              # Custom React hooks
├── services/           # Business logic and API services
└── utils/              # Utility functions
```

## Supabase Setup

1. Create a new Supabase project
2. Run the database schema setup scripts
3. Configure authentication settings
4. Set up storage for product images
5. Deploy Supabase edge functions for payment processing

## Uddokta Pay Integration

1. Create a merchant account at Uddokta Pay
2. Obtain your API credentials
3. Configure the webhook endpoint in your Supabase functions
4. Test the payment flow

## Customization

### Styling

The project uses Tailwind CSS for styling. You can customize the theme in:
- `tailwind.config.ts` - Tailwind configuration
- `src/index.css` - Custom CSS variables and styles

### Colors

The color palette is defined in the CSS variables and can be customized to match your brand.

## Support

For support, please contact:
- Email: bdgamesbazar.net@gmail.com
- WhatsApp: 09613827683

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.