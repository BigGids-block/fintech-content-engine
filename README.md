# Fintech Content Engine

Send a voice note about something a customer said. A few minutes later you have draft posts for the company and for the founder, with warnings beside anything that needs checking.

Built with n8n, Google Sheets, Gemini and Telegram. It never publishes anything. A person approves and posts.

## The problem

The best content a fintech company has is already inside the company: a sales call, a complaint, a question that keeps coming up, a story the founder tells. It rarely gets posted, because someone has to notice it, write it down and turn it into a post.

This does the writing down and the first draft.

## How it works

1. **Tell it about the company.** Fill in one tab: what you do, how you sound, how the founder sounds, what you never say, and the few topics you post about.
2. **Send what you heard.** Send the Telegram bot a voice note, a message, an X post link or an article link. It fills in the sheet. You can also type a row yourself.
3. **Get the posts.** Every 5 minutes it looks for new rows and writes for the company, the founder or both. LinkedIn, X or blog, as text, a carousel outline or a video script.
4. **Check and post.** You get a preview on Telegram. Fix it, mark it Approved, and post it yourself.

Three times a day (7:40, 13:40 and 19:40) it also searches fintech news on your topics and picks up to two stories you can use, each with an idea for how.

## How it avoids filler and made-up facts

- **It skips things.** Anything vague, or outside your topics, gets no post, and it tells you why.
- **It reviews its own first draft.** The AI has to list the invented details, sales lines and neat endings in its draft, then write the post again without them.
- **Code checks the AI.** These checks are plain code, not another prompt. They flag:
  - numbers that are not in your notes
  - quotes that are not word for word
  - X posts that are too long
  - marketing words
  - news posts written from the headline only
- **It learns your taste.** Posts you mark Approved or Posted become the style examples for the next ones.

These checks catch a lot. They do not catch everything, so read each post before it goes out.

## What is in this repo

| File | What it does |
|---|---|
| `workflows/1-content-engine.json` | Writes the posts and finds the news three times a day |
| `workflows/2-telegram-in.json` | Takes voice notes, messages and links from Telegram |
| `sheet/Code.gs` | A small script inside your sheet that lets n8n read and write it |

## Set it up

You need n8n, a Google account, a Gemini API key and a Telegram bot.

**1. The sheet**
1. Create a new Google Sheet, then open **Extensions > Apps Script**.
2. Replace what is there with `sheet/Code.gs` and save.
3. Choose `setUp` in the menu at the top and click **Run**. It creates the three tabs.
4. Click **Deploy > New deployment > Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**. Copy the link that ends in `/exec`.
5. Fill in the "Company" tab.

**2. n8n**
1. Import both files from `workflows/`.
2. Pick your Gemini credential on the Gemini steps, and your Telegram credential on the "Tell me on Telegram" step. Use the same bot for that credential and for `bot_token` below, so everything arrives in one chat.
3. Open the **Settings** step in each workflow and fill in the values:

| Setting | What goes there |
|---|---|
| `sheet_link` | The link ending in `/exec` |
| `sheet_id` | The long ID in your sheet's address, used for the "Open the sheet" link |
| `telegram_chat_id` | Where previews are sent. @userinfobot tells you yours |
| `allowed_chat_ids` | Who can use the bot, separated by commas |
| `bot_token` | Your bot's token from @BotFather |

4. Run each one once by hand, then publish both.

## Keep these private

- **The `/exec` link works like a password.** Anyone who has it can read the three tabs, and can add or change rows in "Add here" and "Posts". If it gets out, archive the deployment and make a new one.
- **The bot token is stored in the Settings step** of the Telegram workflow. Clear it before you export or share that workflow.

## Why it is built this way

- **A script in the sheet instead of a Google sign-in.** Google sign-ins for apps in testing mode expire after 7 days, which kept breaking the automation. The script has no such expiry and can only open this one sheet.
- **n8n collects Telegram messages every minute** instead of waiting for Telegram to call it. That means it works on a laptop with no public address.
- **The sheet is read again right before saving,** so moving a row while the AI is writing does not put the result on the wrong line.
- **If Gemini is busy,** the row is marked "Trying again" and picked up on the next run.

## Limits

- It only runs while n8n is running.
- The bot must not have a webhook set, or be used by another workflow with a Telegram trigger.
- It reads single X links you send. It does not search X.
- Carousels and videos come out as outlines and scripts, not finished designs.
- News ideas are based on headlines, so read the story before posting.
