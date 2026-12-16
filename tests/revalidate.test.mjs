import { beforeEach, expect, mock, test } from "bun:test";

const revalidatePath = mock(() => {});
mock.module("next/cache", () => ({ revalidatePath }));

const { Experience } = await import("../src/collections/Experience");
const { Projects } = await import("../src/collections/Projects");
const { Links } = await import("../src/collections/Links");
const { Profile } = await import("../src/globals/Profile");

const published = { _status: "published" };
const draft = { _status: "draft" };

beforeEach(() => revalidatePath.mockClear());

for (const [collection, path] of [[Experience, "/"], [Projects, "/"], [Links, "/links"]]) {
  const { afterChange, afterDelete } = collection.hooks;

  test(`${collection.slug} changes only refresh ${path} when public content changes`, () => {
    afterChange[0]({ context: {}, operation: "create", doc: draft });
    afterChange[0]({ context: {}, operation: "update", draft: true, doc: draft, previousDoc: published });
    afterDelete[0]({ context: {}, doc: draft });
    expect(revalidatePath).not.toHaveBeenCalled();

    afterChange[0]({ context: {}, operation: "create", doc: published });
    afterChange[0]({ context: {}, operation: "update", doc: published });
    afterDelete[0]({ context: {}, doc: published });
    expect(revalidatePath.mock.calls).toEqual([[path], [path], [path]]);
  });
}

test("unpublishing a project with a pending draft refreshes the homepage", () => {
  Projects.hooks.afterChange[0]({ context: {}, operation: "update", draft: false, doc: draft, previousDoc: draft });
  expect(revalidatePath.mock.calls).toEqual([["/"]]);
});

test("profile edits refresh only the homepage", () => {
  Profile.hooks.afterChange[0]({ context: {} });
  expect(revalidatePath.mock.calls).toEqual([["/"]]);
});

test("seeding can run outside a Next.js request", () => {
  const context = { disableRevalidate: true };
  Projects.hooks.afterChange[0]({ context, operation: "create", doc: published });
  Links.hooks.afterDelete[0]({ context, doc: published });
  Profile.hooks.afterChange[0]({ context });
  expect(revalidatePath).not.toHaveBeenCalled();
});
