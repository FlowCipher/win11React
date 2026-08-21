import React from "react";
import {
  useAppSelector as useSelector,
  useAppDispatch as useDispatch,
} from "../../app/hooks";
import { Icon } from "../../utils/general";
import "./menu.scss";

import * as Actions from "../../actions";

export const ActMenu = () => {
  const menu = useSelector((state) => state.menus);
  const menudata = menu.data[menu.opts];
  const { abpos, isLeft } = useSelector((state) => {
    var acount = state.menus.menus[state.menus.opts].length;
    var tmpos: any = {
        top: state.menus.top,
        left: state.menus.left,
      },
      tmpleft = false;

    var wnwidth = window.innerWidth,
      wnheight = window.innerHeight;

    var ewidth = 312,
      eheight = acount * 28;

    tmpleft = wnwidth - tmpos.left > 504;
    if (wnwidth - tmpos.left < ewidth) {
      tmpos.left = wnwidth - ewidth;
    }

    if (wnheight - tmpos.top < eheight) {
      tmpos.bottom = wnheight - tmpos.top;
      tmpos.top = null;
    }

    return {
      abpos: tmpos,
      isLeft: tmpleft,
    };
  });

  const dispatch = useDispatch();

  const clickDispatch = (event: any) => {
    event.stopPropagation();
    var action = {
      type: event.currentTarget.dataset.action,
      payload: event.currentTarget.dataset.payload,
    };

    if (action.type) {
      if (action.type != action.type.toUpperCase()) {
        (Actions as any)[action.type](action.payload, menu);
      } else {
        dispatch(action);
      }
      dispatch({ type: "MENUHIDE" });
    }
  };

  const keyDispatch = (event: any) => {
    if (event.key === "Escape") {
      dispatch({ type: "MENUHIDE" });
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      clickDispatch(event);
    }
  };

  const menuobj = (data: any) => {
    var mnode: any[] = [];
    data.map((opt: any, i: any) => {
      if (opt.type == "hr") {
        mnode.push(<div key={i} className="menuhr"></div>);
      } else {
        mnode.push(
          <div
            key={i}
            className="menuopt"
            data-dsb={opt.dsb}
            onClick={clickDispatch}
            data-action={opt.action}
            data-payload={opt.payload}
            role="menuitem"
            tabIndex={opt.dsb ? -1 : 0}
            aria-disabled={opt.dsb || undefined}
            onKeyDown={keyDispatch}
          >
            {menudata.ispace != false ? (
              <div className="spcont">
                {opt.icon && opt.type == "svg" ? (
                  <Icon icon={opt.icon} width={16} />
                ) : null}
                {opt.icon && opt.type == "fa" ? (
                  <Icon fafa={opt.icon} width={16} />
                ) : null}
                {opt.icon && opt.type == null ? (
                  <Icon src={opt.icon} width={16} />
                ) : null}
              </div>
            ) : null}
            <div className="nopt">{opt.name}</div>
            {opt.opts ? (
              <Icon
                className="micon rightIcon"
                fafa="faChevronRight"
                width={10}
                color="#999"
              />
            ) : null}
            {opt.dot ? (
              <Icon
                className="micon dotIcon"
                fafa="faCircle"
                width={4}
                height={4}
              />
            ) : null}
            {opt.check ? (
              <Icon
                className="micon checkIcon"
                fafa="faCheck"
                width={8}
                height={8}
              />
            ) : null}
            {opt.opts ? (
              <div
                className="minimenu"
                style={{
                  minWidth: menudata.secwid,
                }}
              >
                {menuobj(opt.opts)}
              </div>
            ) : null}
          </div>
        );
      }
    });

    return mnode;
  };

  return (
    <div
      className="actmenu"
      id="actmenu"
      style={
        {
          ...abpos,
          "--prefix": "MENU",
          width: menudata.width,
        } as React.CSSProperties
      }
      data-hide={menu.hide}
      role="menu"
      aria-hidden={menu.hide}
      onKeyDown={keyDispatch}
      data-left={isLeft}
    >
      {menuobj(menu.menus[menu.opts])}
    </div>
  );
};

export default ActMenu;
