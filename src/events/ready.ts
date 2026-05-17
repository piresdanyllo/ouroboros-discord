import logger from "../utils/logger";

export default {
  name: "ready",
  once: true,
  execute() {
    logger.info("Bot ready (event)");
  },
};
