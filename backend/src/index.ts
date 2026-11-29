import "dotenv/config";
import express, {
  urlencoded,
  type Express,
  type Request,
  type Response,
} from "express";

const app: Express = express();

app.use(urlencoded({ extended: true }));

app.get("/", (req: Request, res: Response) => {
  res.send("hello my friend");
});

app.listen(process.env.PORT);
