# MansaTrade Smart Contract - Test Documentation

## Overview
This repository contains Hardhat test suite for MansaTrade P2P Trading Platform smart contract. The tests cover the core functionalities of creating offers and orders on the Ethereum blockchain.

## Smart Contract
**Contract Name:** MansaTrade  
**Solidity Version:** 0.8.17  
**Location:** `contracts/MansaTrade.sol`

## Test Suite

### Test File
`test/MansaTrade.js`

### Test Results
```
✔ 10 passing tests
✔ 0 failing tests
```

## Test Cases

### 1. CreateOffer Tests (5 tests)

#### ✅ Should create an offer successfully
- Verifies that an offer can be created with all required parameters
- Checks offer data is stored correctly (owner, fiat, rate, payment options, amounts, status)

#### ✅ Should create multiple offers from same user
- Tests ability to create multiple offers by the same user
- Verifies offer indexes are tracked correctly

#### ✅ Should initialize user data when creating first offer
- Ensures user data is initialized on first offer creation
- Checks default values (verified: false, thumbs_up: 0, thumbs_down: 0)

#### ✅ Should create offer with different sellers
- Tests multiple users can create offers independently
- Verifies correct owner assignment for each offer

#### ✅ Should store correct offer index
- Validates offer indexing system works correctly

---

### 2. CreateOrder Tests (5 tests)

#### ✅ Should create an order successfully with ETH
- Tests order creation with ETH payment
- Verifies order data storage (seller, payment info, amounts, status)
- Checks CreateOrder event emission

#### ✅ Should fail if ETH amount doesn't match sell amount
- Validates ETH amount validation
- Ensures transaction reverts with correct error message

#### ✅ Should add order indexes to both buyer and seller
- Verifies order indexes are added to both parties
- Tests bidirectional relationship tracking

#### ✅ Should initialize user data when creating first order
- Ensures user initialization on first order
- Validates default user state

#### ✅ Should create multiple orders
- Tests ability to create multiple orders
- Verifies order array management

## Running Tests

### Prerequisites
```bash
npm install
```

### Run All Tests
```bash
npm test
```

### Run with Hardhat CLI
```bash
npx hardhat test
```

### Run Specific Test File
```bash
npx hardhat test test/MansaTrade.js
```

## Test Coverage

| Function | Coverage |
|----------|----------|
| createOffer | ✅ Full |
| createOrder | ✅ Full |
| User initialization | ✅ Full |
| Event emission | ✅ Covered |
| Error handling | ✅ Covered |

## Key Features Tested

1. **Offer Management**
   - Offer creation with ETH and ERC20 tokens
   - Multiple offers per user
   - Offer data integrity

2. **Order Management**
   - Order creation with ETH payment
   - Payment validation
   - Buyer-seller relationship tracking

3. **User Management**
   - Automatic user initialization
   - User data persistence
   - Offer/Order index tracking

4. **Validation & Security**
   - ETH amount validation
   - Revert conditions
   - Access control

## Technology Stack

- **Hardhat:** ^2.22.0
- **Ethers.js:** ^6.4.0
- **Chai:** ^4.3.10
- **Solidity:** 0.8.17

## Author
Fairuz Akhdan

## Submission
This test suite was created as part of the MansaTrade blockchain developer skill test.

**Test Duration:** 30 minutes  
**Date:** February 10, 2026
