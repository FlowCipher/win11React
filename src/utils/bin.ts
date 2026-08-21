import { count, strip } from "./string";

interface ItemInit {
  type?: string;
  name: string;
  info?: Record<string, any>;
  data?: any;
  host?: Item | null;
}

export class Item {
  type: string;
  name: string;
  info: Record<string, any>;
  data: any;
  host: Item | null;
  id: string;

  constructor({ type, name, info, data, host }: ItemInit) {
    this.type = type || "folder";
    this.name = name;
    this.info = info || {};
    this.info.icon = this.info.icon || this.type;
    this.data = data;
    this.host = host || null;
    this.id = this.gene();
  }

  gene() {
    return Math.random().toString(36).substring(2, 10).toLowerCase();
  }

  getId() {
    return this.id;
  }

  getData() {
    return this.data;
  }

  setData(data: any) {
    this.data = data;
  }
}

export class Bin {
  tree: Item[];
  lookup: Record<string, Item>;
  special: Record<string, string>;

  constructor() {
    this.tree = [];
    this.lookup = {};
    this.special = {};
  }

  setSpecial(spid: string, id: string) {
    this.special[spid] = id;
  }

  setId(id: string, item: Item) {
    this.lookup[id] = item;
  }

  getId(id: string) {
    return this.lookup[id];
  }

  getPath(id: string) {
    var cpath = "";
    var curr: Item | null = this.getId(id);

    while (curr) {
      cpath = curr.name + "\\" + cpath;
      curr = curr.host;
    }

    return count(cpath, "\\") > 1 ? strip(cpath, "\\") : cpath;
  }

  parsePath(cpath: string): string | null {
    if (cpath.includes("%")) {
      return this.special[cpath.trim()];
    }

    const parts = cpath
      .split("\\")
      .filter((x) => x !== "")
      .map((x) => x.trim().toLowerCase());
    if (parts.length === 0) return null;

    var pid: string | null = null,
      curr: Item | null = null;
    for (var i = 0; i < this.tree.length; i++) {
      if (this.tree[i].name.toLowerCase() === parts[0]) {
        curr = this.tree[i];
        break;
      }
    }

    if (curr) {
      let node: Item = curr;
      var i = 1,
        l = parts.length;
      while (node.type === "folder" && i < l) {
        var res = true;
        for (var j = 0; j < node.data.length; j++) {
          if (node.data[j].name.toLowerCase() === parts[i]) {
            i += 1;
            if (node.data[j].type === "folder") {
              res = false;
              node = node.data[j];
            }

            break;
          }
        }

        if (res) break;
      }

      if (i === l) pid = node.id;
    }

    return pid;
  }

  parseFolder(data: any, name?: string, host: Item | null = null): Item {
    var item = new Item({
      type: data.type,
      name: data.name || name,
      info: data.info,
      host: host,
    });

    this.setId(item.id, item);

    if (data.info && data.info.spid) {
      this.setSpecial(data.info.spid, item.id);
    }

    if (item.type !== "folder") {
      item.setData(data.data);
    } else {
      var fdata: Item[] = [];
      if (data.data) {
        for (const key of Object.keys(data.data)) {
          fdata.push(this.parseFolder(data.data[key], key, item));
        }
      }

      item.setData(fdata);
    }

    return item;
  }

  parse(data: Record<string, any>) {
    var drives = Object.keys(data);
    var tree: Item[] = [];
    for (var i = 0; i < drives.length; i++) {
      tree.push(this.parseFolder(data[drives[i]]));
    }

    this.tree = tree;
  }
}
