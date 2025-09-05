import { VeloronaAPITest } from "./velorona";
import dotenv from "dotenv";

dotenv.config();

const veloronaTest = new VeloronaAPITest(process.env.BASE_URL as string);

veloronaTest
  .run({
    load: 100,
    type: "seed",
    isBatch: false,
    concurrency: 10,
  })
  .then(console.log)
  .catch(console.error);
