const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MansaTrade - CreateOffer", function () {
  let mansaTrade;
  let owner, seller, buyer;

  beforeEach(async function () {
    [owner, seller, buyer] = await ethers.getSigners();
    
    const MansaTrade = await ethers.getContractFactory("MansaTrade");
    mansaTrade = await MansaTrade.deploy(owner.address, owner.address);
    await mansaTrade.waitForDeployment();
  });

  it("Should create an offer successfully", async function () {
    const tokenAddress = ethers.ZeroAddress;
    const fiat = "USD";
    const rate = "50000";
    const paymentOptions = "Bank Transfer, PayPal";
    const publicKey = "0x1234567890abcdef";
    const offerTerms = "Payment within 24 hours";
    const timeLimit = 30;
    const isEth = true;
    const tokenAmount = ethers.parseEther("1");
    const minLimit = ethers.parseEther("0.1");
    const maxLimit = ethers.parseEther("0.5");

    await mansaTrade.createOffer(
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
      maxLimit
    );

    const offers = await mansaTrade.getOffers();
    
    expect(offers.length).to.equal(1);
    expect(offers[0].owner).to.equal(owner.address);
    expect(offers[0].fiat).to.equal(fiat);
    expect(offers[0].rate).to.equal(rate);
    expect(offers[0].payment_options).to.equal(paymentOptions);
    expect(offers[0].token_amount).to.equal(tokenAmount);
    expect(offers[0].min_limit).to.equal(minLimit);
    expect(offers[0].max_limit).to.equal(maxLimit);
    expect(offers[0].status).to.equal(true);
  });

  it("Should create multiple offers from same user", async function () {
    await mansaTrade.createOffer(
      ethers.ZeroAddress,
      "USD",
      "50000",
      "Bank Transfer",
      "0xabc",
      "Terms 1",
      30,
      true,
      ethers.parseEther("1"),
      ethers.parseEther("0.1"),
      ethers.parseEther("0.5")
    );

    await mansaTrade.createOffer(
      ethers.ZeroAddress,
      "EUR",
      "45000",
      "PayPal",
      "0xdef",
      "Terms 2",
      60,
      true,
      ethers.parseEther("2"),
      ethers.parseEther("0.2"),
      ethers.parseEther("1")
    );

    const offers = await mansaTrade.getOffers();
    expect(offers.length).to.equal(2);
    
    const userOfferIndexes = await mansaTrade.getOfferIndexesOfUser(owner.address);
    expect(userOfferIndexes.length).to.equal(2);
  });

  it("Should initialize user data when creating first offer", async function () {
    await mansaTrade.createOffer(
      ethers.ZeroAddress,
      "USD",
      "50000",
      "Bank Transfer",
      "0xabc",
      "Terms",
      30,
      true,
      ethers.parseEther("1"),
      ethers.parseEther("0.1"),
      ethers.parseEther("0.5")
    );

    const user = await mansaTrade.getUser(owner.address);
    
    expect(user.user_address).to.equal(owner.address);
    expect(user.verified).to.equal(false);
    expect(user.thumbs_up).to.equal(0);
    expect(user.thumbs_down).to.equal(0);
  });

  it("Should create offer with different sellers", async function () {
    await mansaTrade.createOffer(
      ethers.ZeroAddress,
      "USD",
      "50000",
      "Bank",
      "0xabc",
      "Terms 1",
      30,
      true,
      ethers.parseEther("1"),
      ethers.parseEther("0.1"),
      ethers.parseEther("0.5")
    );

    await mansaTrade.connect(seller).createOffer(
      ethers.ZeroAddress,
      "EUR",
      "45000",
      "PayPal",
      "0xdef",
      "Terms 2",
      60,
      true,
      ethers.parseEther("2"),
      ethers.parseEther("0.2"),
      ethers.parseEther("1")
    );

    const offers = await mansaTrade.getOffers();
    expect(offers.length).to.equal(2);
    expect(offers[0].owner).to.equal(owner.address);
    expect(offers[1].owner).to.equal(seller.address);
  });

  it("Should store correct offer index", async function () {
    await mansaTrade.createOffer(
      ethers.ZeroAddress,
      "USD",
      "50000",
      "Bank",
      "0xabc",
      "Terms",
      30,
      true,
      ethers.parseEther("1"),
      ethers.parseEther("0.1"),
      ethers.parseEther("0.5")
    );

    const offer = await mansaTrade.getOfferByIndex(0);
    expect(offer.offer_index).to.equal(0);
  });
});

describe("MansaTrade - CreateOrder", function () {
  let mansaTrade;
  let owner, seller, buyer;

  beforeEach(async function () {
    [owner, seller, buyer] = await ethers.getSigners();
    
    const MansaTrade = await ethers.getContractFactory("MansaTrade");
    mansaTrade = await MansaTrade.deploy(owner.address, owner.address);
    await mansaTrade.waitForDeployment();

    await mansaTrade.connect(seller).createOffer(
      ethers.ZeroAddress,
      "USD",
      "50000",
      "Bank Transfer",
      "0xabc",
      "Payment within 24 hours",
      30,
      true,
      ethers.parseEther("1"),
      ethers.parseEther("0.1"),
      ethers.parseEther("0.5")
    );
  });

  it("Should create an order successfully with ETH", async function () {
    const sellAmount = ethers.parseEther("0.3");
    
    await expect(
      mansaTrade.connect(buyer).createOrder(
        "Bank Transfer",
        "John Doe",
        "john@example.com",
        "15000",
        0,
        sellAmount,
        { value: sellAmount }
      )
    ).to.emit(mansaTrade, "CreateOrder").withArgs(0);

    const orders = await mansaTrade.getOrders();
    expect(orders.length).to.equal(1);
    expect(orders[0].seller).to.equal(buyer.address);
    expect(orders[0].payment_option).to.equal("Bank Transfer");
    expect(orders[0].account_name).to.equal("John Doe");
    expect(orders[0].receive_amount).to.equal("15000");
    expect(orders[0].sell_amount).to.equal(sellAmount);
    expect(orders[0].status).to.equal(0);
  });

  it("Should fail if ETH amount doesn't match sell amount", async function () {
    const sellAmount = ethers.parseEther("0.3");
    
    await expect(
      mansaTrade.connect(buyer).createOrder(
        "Bank Transfer",
        "John Doe",
        "john@example.com",
        "15000",
        0,
        sellAmount,
        { value: ethers.parseEther("0.2") }
      )
    ).to.be.revertedWith("Please send as sell amount");
  });

  it("Should add order indexes to both buyer and seller", async function () {
    const sellAmount = ethers.parseEther("0.3");
    
    await mansaTrade.connect(buyer).createOrder(
      "Bank Transfer",
      "John Doe",
      "john@example.com",
      "15000",
      0,
      sellAmount,
      { value: sellAmount }
    );

    const buyerOrders = await mansaTrade.getOrderIndexesOfUser(buyer.address);
    const sellerOrders = await mansaTrade.getOrderIndexesOfUser(seller.address);
    
    expect(buyerOrders.length).to.equal(1);
    expect(sellerOrders.length).to.equal(1);
  });

  it("Should initialize user data when creating first order", async function () {
    const sellAmount = ethers.parseEther("0.3");
    
    await mansaTrade.connect(buyer).createOrder(
      "Bank Transfer",
      "John Doe",
      "john@example.com",
      "15000",
      0,
      sellAmount,
      { value: sellAmount }
    );

    const user = await mansaTrade.getUser(buyer.address);
    expect(user.user_address).to.equal(buyer.address);
    expect(user.verified).to.equal(false);
  });

  it("Should create multiple orders", async function () {
    const sellAmount1 = ethers.parseEther("0.2");
    const sellAmount2 = ethers.parseEther("0.3");
    
    await mansaTrade.connect(buyer).createOrder(
      "Bank Transfer",
      "John Doe",
      "john@example.com",
      "10000",
      0,
      sellAmount1,
      { value: sellAmount1 }
    );

    await mansaTrade.connect(buyer).createOrder(
      "PayPal",
      "Jane Doe",
      "jane@example.com",
      "15000",
      0,
      sellAmount2,
      { value: sellAmount2 }
    );

    const orders = await mansaTrade.getOrders();
    expect(orders.length).to.equal(2);
  });
});
