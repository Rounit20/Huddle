const GITHUB_USERNAME_REGEX = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const GITHUB_URL_REGEX =
  /^https?:\/\/(?:www\.)?github\.com\/([a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38})(?:\/([^\/\s?#]+))?\/?(?:[?#].*)?$/i;

const getGithubHeaders = () => {
  const token = process.env.NEXT_PUBLIC_GITHUB_TOKEN;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const parseGitHubUrl = (url) => {
  if (typeof url !== "string") return null;
  const match = url.trim().match(GITHUB_URL_REGEX);
  if (!match) return null;

  return {
    username: match[1],
    repo: match[2] || null,
  };
};

export const checkValidGithubId = async (input) => {
  if (typeof input !== "string") return false;
  const trimmed = input.trim();
  if (!trimmed) return false;

  const parsed = parseGitHubUrl(trimmed);
  const username = parsed ? parsed.username : trimmed;

  return GITHUB_USERNAME_REGEX.test(username);
};

export const checkGithubUrlExists = async (url) => {
  const parsed = parseGitHubUrl(url);
  if (!parsed) return false;

  const { username, repo } = parsed;

  try {
    const apiUrl = repo
      ? `https://api.github.com/repos/${username}/${repo}`
      : `https://api.github.com/users/${username}`;

    const res = await fetch(apiUrl, {
      headers: getGithubHeaders(),
    });
    return res.status === 200;
  } catch {
    return false;
  }
};

export const isValidGithubUrl = (url) => {
  return parseGitHubUrl(url) !== null;
};
