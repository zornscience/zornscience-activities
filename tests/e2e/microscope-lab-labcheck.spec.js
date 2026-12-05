
test("in Lab check mode there is no Try a new run, so the questions always match the run", async ({page}) => {
  await open(page, "?check=1");
  await expect(key(page, "new")).toHaveCount(0);
  await expect(key(page, "another")).toHaveCount(0);
  await expect(page).toHaveURL(/seed=2026/);
  await finish(page);
});
