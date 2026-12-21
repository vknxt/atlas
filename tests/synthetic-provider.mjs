/* Only used by the isolated chat test process. No provider network calls. */
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, opts) => {
  const url = String(input?.url ?? input);
  if (url !== "https://synthetic.invalid/chat/completions") {
    if (url.startsWith("https:"))
      throw new Error("External URL disabled in test");
    return realFetch(input, opts);
  }
  const { messages, stream, model } = JSON.parse(opts.body);
  if (
    !stream ||
    model !== "test-only" ||
    !messages.at(-1).content.includes("DOC_TEST") ||
    !messages[0].content.includes("Atlas")
  ) {
    return new Response(null, { status: 400 });
  }
  const data = ["Retorno ", "sintético."]
    .map(
      (content) =>
        "data: " +
        JSON.stringify({ choices: [{ delta: { content } }] }) +
        "\n\n",
    )
    .join("");
  return new Response(data + "data: [DONE]\n\n", {
    headers: { "Content-Type": "text/event-stream" },
  });
};
