import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";

describe("MansaTrade - CreateOffer", async function () {
  const { viem } = await network.connect();
  const [deployer, seller, buyer] = await viem.getWalletClients();
  const publicClient = await viem.getPublicClient();

  it("Should create an offer successfully", async function () {
    // Deploy contract
    const mansaTrade = await viem.deployContract("MansaTrade", [
      deployer.account.address,
      deployer.account.address,
    ]);

    // Create offer parameters
    const tokenAddress = "0x0000000000000000000000000000000000000000";
    const fiat = "USD";
    const rate = "50000";
    const paymentOptions = "Bank Transfer, PayPal";
    const publicKey = "0x1234567890abcdef";
    const offerTerms = "Payment within 24 hours";
    const timeLimit = 30;
    const isEth = true;
    const tokenAmount = 1000000000000000000n; // 1 ETH
    const minLimit = 100000000000000000n; // 0.1 ETH
    const maxLimit = 500000000000000000n; // 0.5 ETH

    // Create offer
    await mansaTrade.write.createOffer([
      tokenAddress,
      fiat,
      rate,
      paymentOptions,
      publicKey,
      offerTerms,
      timeLimit,
      isEth,
      tokenAmount,
      minLimit,
      maxLimit,
    ]);

    // Get all offers
    const offers = await mansaTrade.read.getOffers();
    
    // Verify offer was created
    assert.equal(offers.length, 1);
    assert.equal(offers[0].owner, deployer.account.address);
    assert.equal(offers[0].fiat, fiat);
    assert.equal(offers[0].rate, rate);
    assert.equal(offers[0].payment_options, paymentOptions);
    assert.equal(offers[0].token_amount, tokenAmount);
    assert.equal(offers[0].min_limit, minLimit);
    assert.equal(offers[0].max_limit, maxLimit);
    assert.equal(offers[0].status, true);
  });

  it("Should create multiple offers from same user", async function () {
    const mansaTrade = await viem.deployContract("MansaTrade", [
      deployer.account.address,
      deployer.account.address,
    ]);

    // Create first offer
    await mansaTrade.write.createOffer([
      "0x0000000000000000000000000000000000000000",
      "USD",
      "50000",
      "Bank Transfer",
      "0xabc",
      "Terms 1",
      30,
      true,
      1000000000000000000n,
      100000000000000000n,
      500000000000000000n,
    ]);

    // Create second offer
    await mansaTrade.write.createOffer([
      "0x0000000000000000000000000000000000000000",
      "EUR",
      "45000",
      "PayPal",
      "0xdef",
      "Terms 2",
      60,
      true,
      2000000000000000000n,
      200000000000000000n,
      1000000000000000000n,
    ]);

    const offers = await mansaTrade.read.getOffers();
    assert.equal(offers.length, 2);
    
    // Verify user has both offer indexes
    const userOfferIndexes = await mansaTrade.read.getOfferIndexesOfUser([
      deployer.account.address,
    ]);
    assert.equal(userOfferIndexes.length, 2);
  });

  it("Should initialize user data when creating first offer", async function () {
    const mansaTrade = await viem.deployContract("MansaTrade", [
      deployer.account.address,
      deployer.account.address,
    ]);

    // Create offer
    await mansaTrade.write.createOffer([
      "0x0000000000000000000000000000000000000000",
      "USD",
      "50000",
      "Bank Transfer",
      "0xabc",
      "Terms",
      30,
      true,
      1000000000000000000n,
      100000000000000000n,
      500000000000000000n,
    ]);

    // Get user data
    const user = await mansaTrade.read.getUser([deployer.account.address]);
    
    assert.equal(user.user_address, deployer.account.address);
    assert.equal(user.verified, false);
    assert.equal(user.thumbs_up, 0n);
    assert.equal(user.thumbs_down, 0n);
  });

  it("Should create offer with different sellers", async function () {
    const mansaTrade = await viem.deployContract("MansaTrade", [
      deployer.account.address,
      deployer.account.address,
    ]);

    // Deployer creates offer
    await mansaTrade.write.createOffer([
      "0x0000000000000000000000000000000000000000",
      "USD",
      "50000",
      "Bank",
      "0xabc",
      "Terms 1",
      30,
      true,
      1000000000000000000n,
      100000000000000000n,
      500000000000000000n,
    ]);

    // Seller creates offer
    const sellerContract = await viem.getContractAt(
      "MansaTrade",
      mansaTrade.address,
      { client: { wallet: seller } }
    );

    await sellerContract.write.createOffer([
      "0x0000000000000000000000000000000000000000",
      "EUR",
      "45000",
      "PayPal",
      "0xdef",
      "Terms 2",
      60,
      true,
      2000000000000000000n,
      200000000000000000n,
      1000000000000000000n,
    ]);

    const offers = await mansaTrade.read.getOffers();
    assert.equal(offers.length, 2);
    assert.equal(offers[0].owner, deployer.account.address);
    assert.equal(offers[1].owner, seller.account.address);
  });
});
