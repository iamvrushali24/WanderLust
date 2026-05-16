const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongoServer;
let app;
let dbReady;
let closeAppResources;
let User;
let Listing;

const signupAndLogin = async (agent, user) => {
    const response = await agent.post("/signup").type("form").send({
        username: user.username,
        email: user.email,
        password: user.password,
    });
    expect(response.statusCode).toBe(302);
};

beforeAll(async () => {
    process.env.NODE_ENV = "test";
    process.env.SESSION_SECRET = "test-session-secret";
    mongoServer = await MongoMemoryServer.create();
    process.env.ATLASDB_URL = mongoServer.getUri();

    ({ app, dbReady, closeAppResources } = require("../../app"));
    await dbReady;
    User = require("../../models/user");
    Listing = require("../../models/listing");
});

beforeEach(async () => {
    if (mongoose.connection.readyState !== 1) {
        await dbReady;
    }
    await mongoose.connection.dropDatabase();
});

afterAll(async () => {
    await closeAppResources();
    await mongoServer.stop();
});

describe("Auth and route protection", () => {
    test("redirects guest users from protected listing creation form", async () => {
        const response = await request(app).get("/listings/new");

        expect(response.statusCode).toBe(302);
        expect(response.headers.location).toBe("/login");
    });

    test("allows logged-in users to access protected listing creation form", async () => {
        const agent = request.agent(app);

        await signupAndLogin(agent, {
            username: "alice",
            email: "alice@example.com",
            password: "password123",
        });

        const response = await agent.get("/listings/new");
        expect(response.statusCode).toBe(200);
    });

    test("prevents non-owners from accessing listing edit route", async () => {
        const owner = new User({
            username: "owner",
            email: "owner@example.com",
        });
        const savedOwner = await User.register(owner, "password123");

        const listing = await Listing.create({
            title: "Owner Listing",
            description: "Private listing",
            image: {
                url: "https://example.com/image.jpg",
                filename: "image",
            },
            price: 1000,
            location: "Test City",
            country: "India",
            owner: savedOwner._id,
        });

        const agent = request.agent(app);
        await signupAndLogin(agent, {
            username: "otheruser",
            email: "other@example.com",
            password: "password123",
        });

        const response = await agent.get(`/listings/${listing._id}/edit`);

        expect(response.statusCode).toBe(302);
        expect(response.headers.location).toBe(`/listings/${listing._id}`);
    });
});
