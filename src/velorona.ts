import axios from "axios";

export class VeloronaAPITest {
  constructor(private readonly base_url: string) {}

  generateRandomNepaliPhoneNumber(): string {
    const prefixes = [
      "980",
      "981",
      "982",
      "984",
      "985",
      "986",
      "974",
      "975",
      "976",
    ];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];

    // Generate remaining digits (7 digits to make total length 10)
    let number = prefix;
    for (let i = 0; i < 7; i++) {
      number += Math.floor(Math.random() * 10).toString();
    }

    return `+977${number}`;
  }
  private sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  testSeed() {
    const url = `${this.base_url}/auth/user/register`;
    const randomEmail = `vel_${Math.random() * Date.now()}@gmail.com`;
    const randomPhone = this.generateRandomNepaliPhoneNumber();
    const body = {
      firstName: "firstName",
      middleName: "middleName",
      lastName: "lastName",
      userEmail: randomEmail,
      userEmailType: "personal",
      userPhone: "+9779802268156",
      password: "Password123!",
      confirmPassword: "Password123!",
      gender: "male",
      userCity: "userCity",
      userState: "userState",
      userCountry: "Nepal",
      companyName: "Suparth Company",
      companyEmail: randomEmail,
      companyPhone: randomPhone,
      companyApartment: "companyApartment",
      companyStreet: "companyStreet",
      companyCity: "companyCity",
      companyState: "companyState",
      companyCountry: "Nepal",
      companyZip: "44610",
      timezone: "Asia/Kathmandu",
      planV2Id: "cme049v2c000ptntsnq6q17k7",
      seedData: true,
    };

    return axios.post(url, body);
  }

  async run(args: {
    load: number;
    type: "seed";
    isBatch?: boolean;
    concurrency?: number;
  }) {
    const { default: pLimit } = await import("p-limit");

    const { load, type, isBatch, concurrency = 4 } = args;
    if (type !== "seed" || load <= 0) return;

    // Sequential mode with a 2s delay between requests
    if (!isBatch) {
      for (let i = 0; i < load; i++) {
        console.log(`Starting Seed ${i + 1}/${load}`);
        await this.testSeed();
        console.log(`Seed ${i + 1}/${load} completed`);
        if (i < load - 1) {
          console.log("Waiting 2 seconds before next seed...");
          await this.sleep(2000);
        }
      }
      return;
    }

    // Batch mode with concurrency control via p-limit
    const lanes = Math.min(Math.max(1, concurrency), load);
    const limit = pLimit(lanes);

    const tasks = Array.from({ length: load }, (_, i) => {
      const worker = (i % lanes) + 1; // round-robin assignment for logs
      return limit(async () => {
        console.log(
          `[Worker ${worker}/${lanes}] Starting Seed ${i + 1}/${load}`
        );
        await this.testSeed();
        console.log(
          `[Worker ${worker}/${lanes}] Completed Seed ${i + 1}/${load}`
        );
      });
    });

    await Promise.all(tasks);
  }
}
