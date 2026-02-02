# ClickBank Vendor Setup Guide for Privately

This guide explains how to set up your copy of Privately for sale on ClickBank.

## Step 1: Create ClickBank Vendor Account

1. Go to https://accounts.clickbank.com/signup/
2. Choose "I want to SELL products" (Vendor account)
3. Complete registration with your business information
4. Note your vendor nickname (this replaces "getfixedsh" in the code)

## Step 2: Add Your Product to ClickBank

1. Log into your ClickBank account
2. Go to Vendor Settings > My Products
3. Click "Add New Product"
4. Fill in product details:
   - **Product Name**: Privately - Privacy & Affiliate Dashboard
   - **Product Type**: Digital Product
   - **Category**: Software & Services > Business Software
   - **Price**: $47.00 (or your preferred price)
   - **Commission**: 50-75% (to attract affiliates)

## Step 3: Set Up Your Sales Page

1. Deploy your Replit app
2. Your sales page will be at: https://your-app-url.replit.app/buy
3. Enter this URL as your "Pitch Page" in ClickBank
4. Set up a Thank You page for after purchase

## Step 4: Configure Payment Processing

1. In ClickBank Vendor Settings, add your payment method
2. Choose direct deposit, wire transfer, or check
3. Set your payment threshold

## Step 5: Update the Sales Page

Edit `client/src/pages/SalesPage.tsx` and replace:
```javascript
const handleBuyNow = () => {
  window.open("https://YOUR-VENDOR-ID.pay.clickbank.net", "_blank");
};
```

Replace `YOUR-VENDOR-ID` with your actual ClickBank vendor nickname.

## Step 6: Set Up Fulfillment

For digital products, you need to deliver the software after purchase:

1. **Option A**: Provide a download link in the Thank You page
2. **Option B**: Send download instructions via email
3. **Option C**: Create a members area for buyers

## Step 7: Launch

1. Test your buy button and checkout process
2. Make sure the product delivers correctly
3. Submit your product for ClickBank approval
4. Once approved, your product will be live in the ClickBank Marketplace

## Tips for Success

- Set competitive commission rates (50%+) to attract affiliates
- Write compelling product descriptions
- Respond quickly to refund requests
- Keep your product updated

## Support

For ClickBank-specific questions, visit: https://support.clickbank.com/
