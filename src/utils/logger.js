/**
 * Logger utility with different severity levels
 */

export const LogLevel = {
  DEBUG: 'DEBUG',
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR',
};

class Logger {
  constructor(currentLogLevel = LogLevel.INFO) {
    this.currentLogLevel = currentLogLevel;
    this.logLevels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR];
  }

  log(level, message, data = null) {
    if (this.logLevels.indexOf(level) >= this.logLevels.indexOf(this.currentLogLevel)) {
      const timestamp = new Date().toISOString();
      const output = `[${timestamp}] [${level}] ${message}`;
      
      if (data) {
        console.log(output, data);
      } else {
        console.log(output);
      }
    }
  }

  debug(message, data = null) {
    this.log(LogLevel.DEBUG, message, data);
  }

  info(message, data = null) {
    this.log(LogLevel.INFO, message, data);
  }

  warn(message, data = null) {
    this.log(LogLevel.WARN, message, data);
  }

  error(message, data = null) {
    this.log(LogLevel.ERROR, message, data);
  }

  setLogLevel(level) {
    this.currentLogLevel = level;
  }
}

export const createLogger = (level = LogLevel.INFO) => {
  return new Logger(level);
};
