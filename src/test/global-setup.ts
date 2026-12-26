import { connect } from "node:net";

const HOST = "localhost";
const PORT = 5433;

const isReachable = () =>
  new Promise<boolean>((resolve) => {
    const socket = connect({ host: HOST, port: PORT });
    socket.setTimeout(2000);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => resolve(false));
  });

export default async function globalSetup() {
  if (await isReachable()) {
    return;
  }

  console.error(
    `\nThe test database is not reachable on ${HOST}:${PORT}.\nStart it with: npm run test:db:up\n`
  );
  process.exit(1);
}
