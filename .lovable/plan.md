# Mobile product card sizing correction

## Scope
Update only the phone layout below 768px in the existing storefront. Keep tablet, desktop, product data, ordering, navigation, and all business behavior unchanged.

## Changes
- Keep exactly two equal product columns with no horizontal overflow.
- Make each phone card near-square with a stable square image area, contained images, comfortable card padding, rounded corners, readable wrapped titles, and clearer price spacing.
- Increase mobile grid and section spacing so roughly two rows are visible at once without feeling cramped.
- Add bottom clearance based on the fixed navigation height and device safe area so the final products and page content remain visible.
- Apply the phone card treatment through the shared product selectors so every filtered category uses the same presentation.
- Update the storefront cache version so Android WebViews load the new CSS.

## Verification
Check widths 360px, 375px, 390px, and 412px for two columns, contained images, readable details, no horizontal overflow, and bottom-navigation clearance. Confirm desktop/tablet computed styles remain unchanged.
