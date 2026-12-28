import "server-only";
import { cache } from "react";
import { defaultDestinations, type Destination } from "@/content/destinations";
import { fillLocales, getItems } from "./items";

export const getDestinationItems = () => getItems("destinations", defaultDestinations);

export const getDestinations = cache(async (): Promise<Destination[]> =>
  (await getDestinationItems()).filter(({ published }) => published).map(({ data }) => fillLocales(data)),
);
