import { MongoClient } from 'mongodb';

const options = {};

type GlobalWithMongo = typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
};

const getClientPromise = (): Promise<MongoClient> => {
  const globalWithMongo = globalThis as GlobalWithMongo;

  if (globalWithMongo._mongoClientPromise) {
    return globalWithMongo._mongoClientPromise;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return Promise.reject(new Error('Invalid/Missing environment variable: "MONGODB_URI"'));
  }

  const client = new MongoClient(uri, options);
  const promise = client.connect();
  globalWithMongo._mongoClientPromise = promise;

  return promise;
};

// Lazily-initializing thenable: importing this module must not connect or
// throw, because `next build` evaluates route modules without runtime env vars.
const clientPromise = {
  then<TResult1 = MongoClient, TResult2 = never>(
    onfulfilled?: ((value: MongoClient) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return getClientPromise().then(onfulfilled, onrejected);
  },
} as Promise<MongoClient>;

export default clientPromise;

export const connectToDatabase = async () => {
  const client = await getClientPromise();
  const db = client.db('secure-rise');
  return db;
};
