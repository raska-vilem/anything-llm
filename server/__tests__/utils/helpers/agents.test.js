/* eslint-env jest */
const {
  applyEmailEdits,
  agentChatHistoryLimit,
} = require("../../../utils/helpers/agents");

describe("agentChatHistoryLimit", () => {
  afterEach(() => delete process.env.AGENT_CHAT_HISTORY_LIMIT);

  it("defaults to 20", () => {
    expect(agentChatHistoryLimit()).toBe(20);
  });

  it("reads a positive value from the env", () => {
    process.env.AGENT_CHAT_HISTORY_LIMIT = "200";
    expect(agentChatHistoryLimit()).toBe(200);
  });

  it.each(["0", "-5", "abc", ""])("falls back to 20 for %j", (value) => {
    process.env.AGENT_CHAT_HISTORY_LIMIT = value;
    expect(agentChatHistoryLimit()).toBe(20);
  });
});

describe("applyEmailEdits", () => {
  const fields = {
    to: "a@example.com",
    subject: "Hello",
    body: "Plain body",
    cc: "c@example.com",
    bcc: undefined,
    htmlBody: "<p>Plain body</p>",
  };

  it("returns the original fields when there are no edits", () => {
    expect(applyEmailEdits(fields)).toBe(fields);
    expect(applyEmailEdits(fields, null)).toBe(fields);
    expect(applyEmailEdits(fields, "nope")).toBe(fields);
    expect(applyEmailEdits(fields, ["to"])).toBe(fields);
  });

  it("applies trimmed string edits for the editable fields only", () => {
    const merged = applyEmailEdits(fields, {
      to: "  b@example.com, d@example.com ",
      cc: "",
      subject: "Updated",
      attachments: ["/etc/passwd"],
      replyTo: "evil@example.com",
    });
    expect(merged).toEqual({
      ...fields,
      to: "b@example.com, d@example.com",
      cc: "",
      subject: "Updated",
    });
    expect(merged.attachments).toBeUndefined();
    expect(merged.replyTo).toBeUndefined();
  });

  it("ignores edits that are not strings", () => {
    const merged = applyEmailEdits(fields, { to: 5, subject: null, body: {} });
    expect(merged).toEqual(fields);
  });

  it("drops the html body once the plain body has been rewritten", () => {
    const merged = applyEmailEdits(fields, { body: "New body" });
    expect(merged.body).toBe("New body");
    expect(merged.htmlBody).toBeUndefined();
  });

  it("does not mutate the original fields", () => {
    applyEmailEdits(fields, { subject: "Changed" });
    expect(fields.subject).toBe("Hello");
  });
});
