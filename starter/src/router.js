function createRoute(name, url, params = {}) {
  return {
    name,
    params,
    url,
  };
}

export function matchRoute(input) {
  const url = input instanceof URL
    ? input
    : new URL(input, window.location.origin);
  const pathname = url.pathname.replace(/\/+$/, "") || "/";

  if (pathname === "/" || pathname === "/catalog") {
    return createRoute("catalog", url);
  }

  const match = pathname.match(/^\/catalog\/([1-9]\d*)$/);
  if (match) {
    return createRoute("product", url, { productId: Number(match[1]) });
  }

  if (pathname === "/cart") {
    return createRoute("cart", url);
  }

  return createRoute("not-found", url);
}

export function shouldHandleNavigation(event, anchor) {
  if (!anchor) return false;
  if (event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download")) return false;

  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return false;

  return true;
}

export function navigate(to, { replace = false, state = null } = {}) {
  const url = new URL(to, window.location.href);

  if (replace) {
    history.replaceState(state, "", url);
  } else {
    history.pushState(state, "", url);
  }

  return url;
}
