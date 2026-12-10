'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { QueryTypes } = require('sequelize');
const { sequelize } = require('../src/models');

const output = path.join(__dirname, '..', 'docs', 'data-dictionary.md');
const placeholder = '[Your description]';

const tablesByName = {
  answers: {
    summary: 'Stores each player’s submitted choice. The database allows one answer per player per question.',
    columns: {
      answer_id: 'Unique ID of the submitted answer.',
      player_id: 'Player seat that submitted the answer.',
      question_id: 'Question the player answered.',
      choice_index: 'Zero-based index of the selected choice.',
      is_correct: 'Whether the selected choice matches the question’s answer key.',
      answered_at: 'Server timestamp recorded when the answer was submitted.',
    },
  },
  book_effects: {
    summary: 'Defines book effect types and their configured values in the game schema.',
    columns: {
      book_effect_id: 'Unique ID of the book effect.',
      effect_type: 'Effect identifier, such as MOVE_FORWARD.',
      effect_value: 'Amount used by the configured effect.',
    },
  },
  exp_transactions: {
    summary: 'Stores records of experience points awarded to user accounts.',
    columns: {
      transaction_id: 'Unique ID of the experience award.',
      user_id: 'Account receiving the experience points.',
      session_id: 'Game session associated with the award.',
      host_user_id: 'Host account associated with the award.',
      exp_amount: 'Number of experience points awarded.',
      awarded_at: 'Time the award was recorded.',
    },
  },
  game_sessions: {
    summary: 'Stores a hosted game, its question set, and the server’s current question state.',
    columns: {
      session_id: 'Internal ID of the game session.',
      session_code: 'Six-digit code used to locate or join the session.',
      host_user_id: 'Host account that created and controls the session.',
      set_id: 'Question set used by the session.',
      status: 'Session state used by the API: WAITING, ACTIVE, or CLOSED.',
      created_at: 'Time the session was created.',
      started_at: 'Time the host started the game.',
      ended_at: 'Time the host closed the game.',
      time_limit_sec: 'Session time-limit setting supplied when the host creates the game.',
      current_position: 'One-based position of the active question in the ordered set.',
      question_started_at: 'Server timestamp used to measure elapsed answer time.',
    },
  },
  leaderboard: {
    summary: 'Stores ranking records defined by the game schema. The live leaderboard endpoint calculates rankings from player scores.',
    columns: {
      entry_id: 'Unique ID of the stored ranking record.',
      player_id: 'Player seat associated with the record.',
      score: 'Score recorded for the ranking entry.',
      rank_position: 'Position recorded for the player in that entry.',
      achieved_at: 'Time the ranking entry was recorded.',
    },
  },
  player_question_progress: {
    summary: 'Stores per-player question progress records defined by the game schema.',
    columns: {
      progress_id: 'Unique ID of the progress record.',
      player_id: 'Player seat whose progress is recorded.',
      question_id: 'Question associated with the progress record.',
      status: 'Recorded state of the player’s progress on the question.',
      attempts: 'Number of attempts recorded for this player and question.',
      completed_at: 'Time the question progress was marked complete, when available.',
    },
  },
  players: {
    summary: 'Stores player seats within sessions. Each account can hold one seat per session.',
    columns: {
      player_id: 'Unique ID of the player’s seat.',
      session_id: 'Game session the player joined.',
      user_id: 'Account that holds the seat.',
      nickname: 'Display name copied to the player’s seat on joining.',
      player_token_hash: 'Hash of the seat token issued when joining or rejoining.',
      token_expires_at: 'Expiration timestamp for the seat token.',
      shelf_position: 'Stored shelf position for the player.',
      ranking: 'Stored rank field for the player seat.',
      score: 'Total points earned from submitted answers.',
      finished_at: 'Completion timestamp set when the host closes a game and the player has answered every question.',
      session_output: 'Optional structured session output associated with the player.',
      joined_at: 'Time the player first joined the session.',
    },
  },
  question_sets: {
    summary: 'Stores named quizzes owned by hosts, including audience information and an optional cover.',
    columns: {
      set_id: 'Unique ID of the question set.',
      title: 'Title shown for the quiz set.',
      description: 'Optional summary of the quiz content.',
      subject: 'Subject or topic covered by the quiz.',
      grade_level: 'Intended audience or grade level for the quiz.',
      host_user_id: 'Account that owns and manages the set.',
      cover_url: 'Optional path to the uploaded PNG or JPEG cover.',
    },
  },
  questions: {
    summary: 'Stores multiple-choice questions in a set. Gameplay uses ascending question ID order.',
    columns: {
      question_id: 'Unique ID of the question.',
      set_id: 'Question set that contains the question.',
      text: 'Question text displayed during gameplay.',
      type: 'Question format accepted by the API, currently MULTIPLE_CHOICE.',
      choices: 'Ordered JSON array of answer-choice strings.',
      correct_index: 'Zero-based index of the correct choice in the array.',
      time_limit_sec: 'Time limit used by the server to score this question.',
      difficulty: 'Difficulty label: EASY, MEDIUM, or HARD.',
    },
  },
  retry_pool: {
    summary: 'Stores player-question pairs in the retry pool defined by the game schema.',
    columns: {
      pool_id: 'Unique ID of the retry record.',
      player_id: 'Player seat associated with the retry.',
      question_id: 'Question associated with the retry.',
      added_at: 'Time the retry entry was added.',
    },
  },
  users: {
    summary: 'Stores registered accounts and their current access roles.',
    columns: {
      user_id: 'Internal ID of the user account.',
      school_id: 'Unique account identifier used for login.',
      full_name: 'Registered name of the account holder.',
      email: 'Unique email address associated with the account.',
      nickname: 'Unique display name associated with the account.',
      role: 'Current access role: PLAYER, HOST, or ADMIN.',
      total_exp: 'Stored total experience points for the account.',
      created_at: 'Time the account was created.',
      password_hash: 'Bcrypt hash used to verify login credentials.',
    },
  },
};

function query(sql, bind) {
  return sequelize.query(sql, { type: QueryTypes.SELECT, bind });
}

function readExistingDescriptions() {
  const descriptions = new Map();
  if (!fs.existsSync(output)) return descriptions;

  let table;

  for (const line of fs.readFileSync(output, 'utf8').split(/\r?\n/)) {
    const heading = line.match(/^### `(\w+)`$/);

    if (heading) {
      table = heading[1];
      continue;
    }

    if (!table || !line.startsWith('|')) continue;

    const cells = line.split('|').map((cell) => cell.trim());
    const column = cells[1]?.match(/^`(\w+)`$/);
    const description = cells[6];

    if (column && description && description !== placeholder) {
      descriptions.set(`${table}.${column[1]}`, description);
    }
  }

  return descriptions;
}

function describeRule(rule) {
  if (rule.kind === 'p') return 'PK';
  if (rule.kind === 'u') return `UNIQUE (${rule.name})`;
  return rule.definition;
}

async function main() {
  const descriptions = readExistingDescriptions();

  const tables = await query(`
    SELECT tablename AS name
    FROM pg_tables
    WHERE schemaname = 'public'
      AND tablename NOT IN ('SequelizeMeta', 'SequelizeData')
    ORDER BY tablename
  `);

  const lines = [
    '# Data dictionary',
    '',
    'Generated from the PostgreSQL schema by `npm run docs:dictionary`.',
    '',
  ];

  let missingDescriptions = 0;

  for (const { name: table } of tables) {
    const documentation = tablesByName[table];

    const columns = await query(`
      SELECT column_name, data_type, character_maximum_length,
             is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = $table
      ORDER BY ordinal_position
    `, { table });

    const rules = await query(`
      SELECT c.conname AS name, c.contype AS kind,
             pg_get_constraintdef(c.oid) AS definition,
             a.attname AS column_name
      FROM pg_constraint AS c
      JOIN pg_class AS t ON t.oid = c.conrelid
      JOIN pg_namespace AS n ON n.oid = t.relnamespace
      JOIN pg_attribute AS a
        ON a.attrelid = t.oid AND a.attnum = ANY(c.conkey)
      WHERE n.nspname = 'public' AND t.relname = $table
        AND c.contype IN ('p', 'f', 'u', 'c')
      ORDER BY c.conname
    `, { table });

    if (!documentation?.summary) missingDescriptions += 1;

    lines.push(
      '### `' + table + '`',
      '',
      documentation?.summary || placeholder,
      '',
      '| Column | Type | Null | Default | Keys and rules | Description |',
      '| --- | --- | --- | --- | --- | --- |'
    );

    for (const column of columns) {
      const name = column.column_name;
      const length = column.character_maximum_length;
      const type = length ? `${column.data_type}(${length})` : column.data_type;
      const defaultValue = column.column_default?.startsWith('nextval(')
        ? 'auto number'
        : column.column_default || '';

      const keys = rules
        .filter((rule) => rule.column_name === name)
        .map(describeRule)
        .join(', ');

      const description =
        descriptions.get(`${table}.${name}`) ||
        documentation?.columns[name] ||
        placeholder;

      if (description === placeholder) missingDescriptions += 1;

      const row = [
        '`' + name + '`',
        type,
        column.is_nullable === 'YES' ? 'yes' : 'no',
        defaultValue,
        keys,
        description,
      ];

      lines.push(`| ${row.map((cell) => cell.replace(/\|/g, '/')).join(' | ')} |`);
    }

    lines.push('');
  }

  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, `${lines.join('\n')}\n`);

  console.log(
    `Wrote docs/data-dictionary.md: ${tables.length} tables, ` +
      `${missingDescriptions} missing descriptions.`
  );
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());