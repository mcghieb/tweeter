import { ServerFacade } from "../network/ServerFacade";

export abstract class Service {
  protected facade: ServerFacade = new ServerFacade();
}
