# Realtive - Decentralized Rental Property Management System

## Project Overview
Frontend for a decentralized rental property management system. Enables property owners and tenants to manage listings, bookings, and agreements with blockchain integration using ethers.js.

## Tech Stack

### Frontend
- **Framework**: React 19.2 + Vite 7.2
- **Styling**: Tailwind CSS 4.1
- **Routing**: React Router DOM 7.11
- **Blockchain**: ethers.js 6.16
- **UI Components**: MUI Material 7.3, Lucide-react, react-icons
- **Notifications**: react-hot-toast
- **Build Tool**: Vite

### Smart Contracts
- **Language**: Solidity 0.8.x+
- **Framework**: Hardhat (compilation, testing, deployment)
- **Testing**: Chai, Hardhat test framework
- **Contract Standards**: ERC20, ERC721 (as needed)
- **Networks**: Ethereum (mainnet/testnet), Polygon, other EVM chains

## Project Structure

### Frontend Structure
```
src/
├── pages/
│   ├── MainFlow/        # Main user flow (Home, About, Services)
│   ├── Pages/           # Feature pages (PropertyDetail, LatestProperty)
│   ├── AuthFlow/        # Authentication pages
│   └── AdminFlow/       # Admin dashboard
├── components/
│   ├── Property*/       # Property-related components
│   ├── Contact*/        # Contact sections
│   ├── Service*/        # Service displays
│   ├── Sidebar/         # Navigation sidebar
│   └── [feature]/       # Feature-specific components
├── Layouts/             # Layout wrappers (MainLayout)
├── routes/              # Route configuration
├── constant/            # Constants & mock data
├── utils/               # Utility functions (Web3, helpers)
├── abi/                 # Contract ABIs (generated from compilation)
└── main.jsx            # Entry point
```

### Smart Contract Structure
```
contracts/
├── PropertyRental.sol           # Main rental property contract
├── PropertyToken.sol            # Property NFT/token contract
├── RentalAgreement.sol          # Rental agreement contract
├── interfaces/
│   ├── IPropertyRental.sol      # Interface definitions
│   └── IERC*.sol               # Standard interfaces
└── libraries/                   # Shared libraries

test/
├── PropertyRental.test.js       # Contract tests
├── PropertyToken.test.js
├── RentalAgreement.test.js
└── fixtures/                    # Test fixtures/mocks

scripts/
├── deploy.js                    # Deployment script
├── verify.js                    # Contract verification
└── seed.js                      # Local testing seed data

artifacts/                       # Compiled contracts (auto-generated)
deployments/                     # Deployment addresses by network
```

## Key Pages & Features
- **Home** - Hero, statistics, featured properties, how-it-works
- **Property Listings** - Browse and filter properties
- **Property Details** - Full property info, images, features, location map
- **Booking Page** - Reserve/book properties
- **Services** - Service offerings
- **About** - Company information
- **Auth** - Login/registration flow
- **Admin Dashboard** - Property management for admins
- **Contact** - Contact section with CTA

## Development Guidelines

### Component Patterns
- Use functional components with hooks
- PascalCase for component files (`PropertyCard.jsx`)
- Keep component files under 300 lines; split if larger
- Export components at bottom of file

### Styling
- Use Tailwind utility classes (no inline CSS)
- Reference `tailwind.config.js` for theme
- Mobile-first responsive design (sm:, md:, lg: breakpoints)
- Use Lucide-react for icons where possible

### Blockchain Integration (Frontend)
- Ethers.js handles Web3 connections
- Isolate wallet interactions in utility functions
- Keep blockchain logic separate from UI components
- Store contract ABIs in `/src/abi/` for easy access
- Create contract instance utilities for reuse across components

### Smart Contract Development
- Use Solidity 0.8.x+ with explicit pragma version
- Keep contracts under 10KB (avoid contract size limits)
- Use events for state changes and off-chain tracking
- Implement access control (onlyOwner, roles) for sensitive functions
- Include natspec comments for public/external functions
- Gas optimization: use uint256 unless smaller type is necessary
- Always use SafeTransfer for ERC20/721 operations
- Test with both happy path and edge cases
- Never use `tx.origin` for authorization
- Keep state variables private with getter functions where needed

### State Management
- Use React Context for global state
- useState for local component state
- Keep props drilling minimal

### Code Quality
- No comments unless WHY is non-obvious
- Use meaningful variable names
- Avoid premature abstractions
- Single responsibility per component

### Smart Contract Code Standards
- Use underscores for internal/private variables: `_amount`, `_owner`
- Use immutable for constructor-set values: `address immutable owner`
- Revert with descriptive messages: `require(msg.value > 0, "Amount must be > 0")`
- Use custom errors for gas efficiency: `error InsufficientBalance()`
- Include natspec for all public functions: `/// @param amount The transfer amount`
- Consistent function ordering: constructor → public → internal → private

## Important Conventions
- Page components go in `/pages/MainFlow`, `/pages/Pages`, etc.
- Reusable components in `/components`
- Constants in `/constant/` (mockdata.js, home.js, etc.)
- Routes defined in `/routes/Routes.jsx`

## Common Tasks

### Add New Page
1. Create folder in appropriate flow (`/pages/MainFlow/FeatureName/`)
2. Create component file
3. Add route in `/routes/Routes.jsx`
4. Import in main App.jsx if needed

### Create Property Component
1. Place in `/components/propertydetail/` or appropriate folder
2. Accept property data as props
3. Use Tailwind for layout
4. Use Lucide/react-icons for icons

### Handle Web3 Interactions
1. Keep wallet logic in separate util files
2. Use ethers.js API
3. Handle errors gracefully
4. Show toast notifications for user feedback

### Create Smart Contract
1. Create `.sol` file in `/contracts/` directory
2. Use Solidity 0.8.x+ with explicit pragma
3. Implement access control for sensitive functions
4. Define clear events for state changes
5. Write comprehensive natspec documentation
6. Test locally with Hardhat before deployment

### Deploy Contract
1. Create deployment script in `/scripts/deploy.js`
2. Set network in `hardhat.config.js`
3. Run: `npx hardhat run scripts/deploy.js --network <networkName>`
4. Update deployment addresses in `/deployments/` folder
5. Generate ABI and copy to `/src/abi/` for frontend use
6. Verify contract on Etherscan if on public network

### Integrate Contract with Frontend
1. Copy contract ABI to `/src/abi/<ContractName>.json`
2. Create utility file: `/src/utils/<ContractName>Contract.js`
3. Use ethers.js to instantiate contract with ABI
4. Handle contract calls with proper error handling
5. Update constants with deployed contract addresses

## Development Commands

### Frontend Commands
```bash
npm run dev      # Start Vite dev server (http://localhost:5173)
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

### Smart Contract Commands
```bash
npx hardhat compile              # Compile contracts
npx hardhat test                 # Run test suite
npx hardhat run scripts/deploy.js --network localhost  # Deploy locally
npx hardhat run scripts/deploy.js --network sepolia    # Deploy to testnet
npx hardhat node                 # Start local blockchain node
npx hardhat verify --network etherscan <address> <args>  # Verify on Etherscan
```

## File Naming

### Frontend Files
- Components: `PascalCase.jsx` (e.g., `PropertyCard.jsx`)
- Utils/helpers: `camelCase.js` (e.g., `formatPrice.js`)
- Constants: `UPPER_SNAKE_CASE` in const files
- Folders: `lowercase` or `PascalCase` for components
- ABIs: `PascalCase.json` (e.g., `PropertyRental.json`)

### Smart Contract Files
- Contracts: `PascalCase.sol` (e.g., `PropertyRental.sol`)
- Interfaces: `IPascalCase.sol` (e.g., `IPropertyRental.sol`)
- Libraries: `PascalCase.sol` (e.g., `AccessControl.sol`)
- Test files: `PascalCase.test.js` (e.g., `PropertyRental.test.js`)
- Scripts: `camelCase.js` (e.g., `deploy.js`, `verify.js`)

## Testing & Performance

### Frontend Testing
- Test in multiple browsers
- Verify responsive design on mobile (use DevTools)
- Check Lighthouse scores before deployment
- Ensure Web3 connections work on target networks

### Smart Contract Testing
- Write tests for all public functions
- Test happy path and edge cases
- Test access control: only authorized users can call restricted functions
- Test state transitions: verify contract state changes correctly
- Test events: ensure events are emitted with correct parameters
- Use fixtures for contract setup to avoid duplication
- Test contract interactions and integrations
- Verify gas efficiency for critical functions
- Use hardhat's time manipulation for time-dependent functions
- Aim for >90% code coverage

## Notes

### Frontend Notes
- Property images should be optimized (WebP where possible)
- Toast notifications for confirmations/errors
- Keep admin dashboard secure
- Consider gas fees when designing blockchain interactions

### Smart Contract Notes
- Store contract addresses in environment variables (`REACT_APP_CONTRACT_ADDRESS`)
- Always use `SafeTransferFrom` for ERC20/721 transfers
- Never use `block.timestamp` directly for critical logic (it can be manipulated by miners)
- Implement reentrancy guards for functions transferring value
- Update frontend contract ABIs after each contract deployment
- Use OpenZeppelin contracts for standard implementations (ERC20, ERC721, AccessControl)
- Keep track of deployed contract addresses for each network
- Audit contracts before mainnet deployment
- Use events extensively for off-chain data indexing
- Document gas-critical functions and their optimization strategies
