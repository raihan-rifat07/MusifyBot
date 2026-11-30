"use strict";

const constants = require("../../constants");
const messages = require("../../copy/messages");
const listing = require("../../services/listing");
const playback = require("../../services/playback");
const sessions = require("../../state/sessions");

async function handleQueue(bot, msg) {
  const chatId = msg.chat.id;
  try {
    const queue = sessions.getQueue(chatId);
    if (queue.length === 0) {
      await bot.sendMessage(chatId, messages.queueEmpty());
      return;
    }
    await listing.presentList(bot, chatId, queue.slice(), { kind: constants.LIST_KIND.QUEUE, query: "Up Next" });
  } catch (err) {
    console.error("[musicbot] handleQueue failed", err.message);
    try { await bot.sendMessage(chatId, messages.genericError()); } catch (_) {}
  }
}

async function handleSkip(bot, msg) {
  const chatId = msg.chat.id;
  try {
    const next = sessions.shiftQueue(chatId);
    if (!next) {
      await bot.sendMessage(chatId, messages.queueEmpty());
      return;
    }
    await playback.playTrack(bot, chatId, next);
  } catch (err) {
    console.error("[musicbot] handleSkip failed", err.message);
    try { await bot.sendMessage(chatId, messages.genericError()); } catch (_) {}
  }
}

async function handleStop(bot, msg) {
  const chatId = msg.chat.id;
  try {
    sessions.clearQueue(chatId);
    sessions.clearActiveList(chatId);
    await bot.sendMessage(chatId, messages.queueCleared());
  } catch (err) {
    console.error("[musicbot] handleStop failed", err.message);
    try { await bot.sendMessage(chatId, messages.genericError()); } catch (_) {}
  }
}

async function handlePing(bot, msg) {
  const chatId = msg.chat.id;
  try {
    const started = Date.now();
    const musicApi = require("../../clients/musicApi");
    await musicApi.discover();
    const apiStatus = musicApi.getHealth().status;
    await bot.sendMessage(chatId, messages.pingResult(Date.now() - started, apiStatus));
  } catch (err) {
    console.error("[musicbot] handlePing failed", err.message);
    try { await bot.sendMessage(chatId, messages.genericError()); } catch (_) {}
  }
}

module.exports = { handleQueue, handleSkip, handleStop, handlePing };
