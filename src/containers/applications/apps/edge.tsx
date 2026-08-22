import React, { useState, useEffect } from "react";
import {
  useAppSelector as useSelector,
  useAppDispatch as useDispatch,
} from "../../../app/hooks";
import { Icon, ToolBar, LazyComponent } from "../../../utils/general";

const HOME = "about:home";

type Tab = {
  id: number;
  url: string;
  input: string;
  history: string[];
  hindex: number;
};

type QuickLink = {
  name: string;
  url: string;
  favicon?: string;
};

// Bing intentionally removed from the bookmark / quick-link list.
const quickLinks: QuickLink[] = [
  { name: "Google", url: "https://www.google.com/?igu=1" },
  {
    name: "Youtube",
    url: "https://www.youtube.com/embed/m0EHSoZzHEA?si=ldf3hU97XYt6qod5",
  },
  { name: "blueedge", url: "https://blueedge.me" },
  {
    name: "andrewstech",
    url: "https://andrewstech.me",
    favicon: "https://avatars.githubusercontent.com/u/45342431",
  },
  { name: "Unescape", url: "https://blueedge.me/unescape" },
  { name: "Inception", url: "https://win11.blueedge.me" },
  {
    name: "Spotify",
    url: "https://open.spotify.com/embed/user/jhfivkgdtg4s97pwbo1rbvr9v/playlist/6IdR78TOog83PV4XhLDvWN",
  },
  { name: "BlueLab", url: "https://bluelab.blueedge.me" },
  { name: "Othello", url: "https://othello.blueedge.me" },
];

const faviconOf = (link: QuickLink) => {
  if (link.favicon) return link.favicon;
  try {
    return new URL(link.url).origin + "/favicon.ico";
  } catch {
    return "";
  }
};

const isValidURL = (string: string) => {
  var res = string.match(
    /(http(s)?:\/\/.)?(www\.)?[-a-zA-Z0-9@:%._\+~#=]{2,256}\.[a-z]{2,6}\b([-a-zA-Z0-9@:%_\+.~#?&//=]*)/g
  );
  return res !== null;
};

const normalizeQuery = (query: string) => {
  var qry = query.trim();
  if (!qry) return HOME;
  if (isValidURL(qry)) {
    if (!qry.startsWith("http")) qry = "https://" + qry;
    return qry;
  }
  return "https://www.google.com/search?igu=1&q=" + encodeURIComponent(qry);
};

const titleOf = (url: string) => {
  if (url === HOME) return "New Tab";
  const match = quickLinks.find((l) => l.url === url);
  if (match) return match.name;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

let tabSeq = 1;
const createTab = (url: string = HOME): Tab => ({
  id: tabSeq++,
  url,
  input: url === HOME ? "" : url,
  history: [url],
  hindex: 0,
});

const HomeScreen = ({ onNavigate }: { onNavigate: (url: string) => void }) => {
  const [query, setQuery] = useState("");
  // Random, API-key-free wallpaper (Lorem Picsum) picked fresh per new tab.
  const [bg] = useState(
    () => `https://picsum.photos/seed/${Math.floor(Math.random() * 1e6)}/1600/900`
  );

  const search = (e: any) => {
    if (e.key === "Enter") {
      onNavigate(normalizeQuery(e.target.value));
    }
  };

  return (
    <div
      className="edgeHome w-full h-full flex flex-col items-center"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.6)), url(${bg})`,
      }}
    >
      <div className="edgeHomeInner flex flex-col items-center">
        <div className="edgeHomeTitle">Blue Edge</div>
        <div className="edgeHomeSearch flex items-center">
          <Icon fafa="faSearch" width={14} margin="0 10px" />
          <input
            className="flex-grow"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={search}
            placeholder="Search the web or enter a URL"
            type="text"
            aria-label="Search the web or enter a URL"
          />
        </div>
        <div className="edgeHomeLabel text-xs">Quick links</div>
        <div className="edgeHomeGrid">
          {quickLinks.map((link, i) => (
            <div
              key={i}
              className="edgeQuick prtclk handcr flex flex-col items-center"
              onClick={() => onNavigate(link.url)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onNavigate(link.url);
              }}
            >
              <div className="edgeQuickIcon flex items-center justify-center">
                <Icon ext width={28} src={faviconOf(link)} />
              </div>
              <div className="edgeQuickName text-xs">{link.name}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const EdgeMenu = () => {
  const wnapp = useSelector((state) => state.apps.edge);
  const [tabs, setTabs] = useState<Tab[]>(() => [createTab()]);
  const [active, setActive] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [ierror, setErr] = useState(true);
  const dispatch = useDispatch();

  const current = tabs[active] || tabs[0];

  const navigate = (target: string) => {
    setTabs((prev) =>
      prev.map((t, i) => {
        if (i !== active) return t;
        const history = t.history.slice(0, t.hindex + 1);
        history.push(target);
        return {
          ...t,
          url: target,
          input: target === HOME ? "" : target,
          history,
          hindex: history.length - 1,
        };
      })
    );
  };

  const goBack = () => {
    setTabs((prev) =>
      prev.map((t, i) => {
        if (i !== active || t.hindex <= 0) return t;
        const hindex = t.hindex - 1;
        const url = t.history[hindex];
        return { ...t, hindex, url, input: url === HOME ? "" : url };
      })
    );
  };

  const goForward = () => {
    setTabs((prev) =>
      prev.map((t, i) => {
        if (i !== active || t.hindex >= t.history.length - 1) return t;
        const hindex = t.hindex + 1;
        const url = t.history[hindex];
        return { ...t, hindex, url, input: url === HOME ? "" : url };
      })
    );
  };

  const reload = () => setReloadKey((k) => k + 1);

  const goHome = () => navigate(HOME);

  const setInput = (value: string) => {
    setTabs((prev) =>
      prev.map((t, i) => (i === active ? { ...t, input: value } : t))
    );
  };

  const submitInput = (e: any) => {
    if (e.key === "Enter") navigate(normalizeQuery(e.target.value));
  };

  const addTab = () => {
    setTabs((prev) => {
      const next = [...prev, createTab()];
      setActive(next.length - 1);
      return next;
    });
  };

  const closeTab = (e: any, index: number) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (tabs.length <= 1) {
      dispatch({ type: wnapp.action, payload: "close" });
      return;
    }
    setTabs((prev) => prev.filter((_, i) => i !== index));
    setActive((prevActive) => {
      if (index < prevActive) return prevActive - 1;
      if (index === prevActive) return Math.min(prevActive, tabs.length - 2);
      return prevActive;
    });
  };

  useEffect(() => {
    if (wnapp.url) {
      setTabs((prev) => {
        const next = [...prev, createTab(wnapp.url)];
        setActive(next.length - 1);
        return next;
      });
      dispatch({ type: "EDGELINK" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wnapp.url]);

  return (
    <div
      className="edgeBrowser floatTab dpShad"
      data-size={wnapp.size}
      data-max={wnapp.max}
      style={{
        ...(wnapp.size == "cstm" ? wnapp.dim : null),
        zIndex: wnapp.z,
      }}
      data-hide={wnapp.hide}
      id={wnapp.icon + "App"}
    >
      <ToolBar
        app={wnapp.action}
        icon={wnapp.icon}
        size={wnapp.size}
        name="Browser"
        float
      />
      <div className="windowScreen flex flex-col">
        <div className="overTool flex items-end">
          <Icon src={wnapp.icon} width={14} margin="0 6px" />
          {tabs.map((tab, i) => (
            <div
              key={tab.id}
              className="btab"
              data-active={i === active}
              onClick={() => setActive(i)}
              role="tab"
              aria-selected={i === active}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setActive(i);
              }}
            >
              <div className="btabName">{titleOf(tab.url)}</div>
              <Icon
                fafa="faTimes"
                onClick={(e: any) => closeTab(e, i)}
                width={10}
                label="Close tab"
              />
            </div>
          ))}
          <Icon
            className="newtabbtn"
            fafa="faPlus"
            onClick={addTab}
            width={12}
            margin="0 6px"
            label="New tab"
          />
        </div>
        <div className="restWindow flex-grow flex flex-col">
          <div className="addressBar w-full h-10 flex items-center">
            <Icon
              className="edgenavicon"
              src="left"
              onClick={goBack}
              width={14}
              ui
              margin="0 8px"
              label="Back"
            />
            <Icon
              className="edgenavicon"
              src="right"
              onClick={goForward}
              width={14}
              ui
              margin="0 8px"
              label="Forward"
            />
            <Icon
              fafa="faRedo"
              onClick={reload}
              width={14}
              margin="0 8px"
              label="Reload"
            />
            <Icon
              fafa="faHome"
              onClick={goHome}
              width={18}
              margin="0 16px"
              label="Home"
            />
            <div className="addCont relative flex items-center">
              <input
                className="w-full h-6 px-4"
                onKeyDown={submitInput}
                onChange={(e) => setInput(e.target.value)}
                value={current.input}
                placeholder="Type url or a query to search"
                type="text"
                aria-label="Address bar"
              />
              <Icon
                className="z-1 handcr"
                src="google"
                ui
                onClick={() =>
                  submitInput({
                    key: "Enter",
                    target: { value: current.input },
                  })
                }
                width={14}
                margin="0 10px"
                label="Search"
              />
            </div>
          </div>
          <div className="w-full bookbar py-2">
            <div className="flex">
              {quickLinks.map((link, i) => (
                <div
                  key={i}
                  className="flex handcr items-center ml-2 mr-1 prtclk"
                  onClick={() => navigate(link.url)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") navigate(link.url);
                  }}
                >
                  <Icon className="mr-1" ext width={16} src={faviconOf(link)} />
                  <div className="text-xs">{link.name}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="siteFrame flex-grow overflow-hidden relative">
            <LazyComponent show={!wnapp.hide}>
              {current.url === HOME ? (
                <HomeScreen onNavigate={navigate} />
              ) : (
                <iframe
                  key={`${current.id}-${reloadKey}`}
                  src={current.url}
                  id="isite"
                  frameBorder="0"
                  className="w-full h-full"
                  title="site"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                ></iframe>
              )}
            </LazyComponent>

            {current.url !== HOME ? (
              <div
                className={`bg-blue-100 w-64 rounded dpShad p-2 absolute bottom-0 right-0 my-4 mx-12 transition-all ${
                  ierror ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              >
                <div
                  className="absolute bg-red-400 m-1 text-red-900 text-xs px-1 font-bold handcr top-0 right-0 rounded hover:bg-red-500"
                  onClick={() => setErr(false)}
                >
                  x
                </div>
                <div className="text-gray-800 text-xs font-medium">
                  If it shows <b>"Refused to connect"</b>, then{" "}
                  <b>that website doesn't allow </b>
                  other websites to show their content. <b>I cannot fix it</b>.
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
