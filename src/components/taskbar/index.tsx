import { useEffect, useState } from "react";
import {
  useAppSelector as useSelector,
  useAppDispatch as useDispatch,
} from "../../app/hooks";
import { Icon } from "../../utils/general";
import Battery from "../shared/Battery";
import "./taskbar.scss";

const Taskbar = () => {
  const tasks = useSelector((state) => {
    return state.taskbar;
  });
  const apps = useSelector((state) => {
    var tmpApps = { ...state.apps };
    for (var i = 0; i < state.taskbar.apps.length; i++) {
      tmpApps[state.taskbar.apps[i].icon].task = true;
    }
    return tmpApps;
  });
  const dispatch = useDispatch();

  const showPrev = (event: any) => {
    var ele = event.target;
    while (ele && ele.getAttribute("value") == null) {
      ele = ele.parentElement;
    }

    var appPrev = ele.getAttribute("value");
    var xpos = window.scrollX + ele.getBoundingClientRect().left;

    var offsetx = Math.round((xpos * 10000) / window.innerWidth) / 100;

    dispatch({
      type: "TASKPSHOW",
      payload: {
        app: appPrev,
        pos: offsetx,
      },
    });
  };

  const hidePrev = () => {
    dispatch({ type: "TASKPHIDE" });
  };

  const clickDispatch = (event: any) => {
    var action = {
      type: event.currentTarget.dataset.action,
      payload: event.currentTarget.dataset.payload,
    };

    if (action.type) {
      dispatch(action);
    }
  };

  const keyboardDispatch = (event: any) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      clickDispatch(event);
    }
  };

  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="taskbar">
      <div className="taskcont">
        <div className="tasksCont" data-menu="task" data-side={tasks.align}>
          <div className="tsbar" onMouseOut={hidePrev}>
            <Icon
              className="tsIcon"
              src="home"
              width={24}
              click="STARTOGG"
              label="Start"
            />
            {tasks.search ? (
              <Icon
                click="STARTSRC"
                className="tsIcon searchIcon"
                icon="taskSearch"
                label="Search"
              />
            ) : null}
            {tasks.widgets ? (
              <Icon
                className="tsIcon widget"
                src="widget"
                width={24}
                click="WIDGTOGG"
                label="Widgets"
              />
            ) : null}
            {tasks.apps.map((task: any, i: any) => {
              var isHidden = apps[task.icon].hide;
              var isActive = apps[task.icon].z == apps.hz;
              return (
                <div
                  key={i}
                  onMouseOver={
                    (!isActive && !isHidden && showPrev) || undefined
                  }
                  {...({ value: task.icon } as any)}
                >
                  <Icon
                    className="tsIcon"
                    width={24}
                    open={isHidden ? null : true}
                    click={task.action}
                    active={isActive}
                    payload="togg"
                    src={task.icon}
                    label={task.name}
                  />
                </div>
              );
            })}
            {Object.keys(apps).map((key, i) => {
              var isActive = key != "hz" && apps[key].z == apps.hz;
              return key != "hz" &&
                key != "undefined" &&
                !apps[key].task &&
                !apps[key].hide ? (
                <div
                  key={i}
                  onMouseOver={(!isActive && showPrev) || undefined}
                  {...({ value: apps[key].icon } as any)}
                >
                  <Icon
                    className="tsIcon"
                    width={24}
                    active={isActive}
                    click={apps[key].action}
                    payload="togg"
                    open="true"
                    src={apps[key].icon}
                    label={apps[key].name}
                  />
                </div>
              ) : null;
            })}
          </div>
        </div>
        <div className="taskright">
          <div
            className="px-2 prtclk handcr hvlight flex"
            onClick={clickDispatch}
            onKeyDown={keyboardDispatch}
            data-action="BANDTOGG"
            role="button"
            tabIndex={0}
            aria-label="Show hidden icons"
          >
            <Icon fafa="faChevronUp" width={10} />
          </div>
          <div
            className="prtclk handcr my-1 px-1 hvlight flex rounded"
            onClick={clickDispatch}
            onKeyDown={keyboardDispatch}
            data-action="PANETOGG"
            role="button"
            tabIndex={0}
            aria-label="Quick settings"
          >
            <Icon className="taskIcon" src="wifi" ui width={16} />
            <Icon
              className="taskIcon"
              src={"audio" + tasks.audio}
              ui
              width={16}
            />
            <Battery />
          </div>

          <div
            className="taskDate m-1 handcr prtclk rounded hvlight"
            onClick={clickDispatch}
            onKeyDown={keyboardDispatch}
            data-action="CALNTOGG"
            role="button"
            tabIndex={0}
            aria-label="Calendar and notifications"
          >
            <div>
              {time.toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "numeric",
              })}
            </div>
            <div>
              {time.toLocaleDateString("en-US", {
                year: "2-digit",
                month: "2-digit",
                day: "numeric",
              })}
            </div>
          </div>
          <Icon
            className="graybd my-4"
            ui
            width={6}
            click="SHOWDSK"
            label="Show desktop"
            pr
          />
        </div>
      </div>
    </div>
  );
};

export default Taskbar;
