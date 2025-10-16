
// Global javascript holding any necessary information for the ConfigSpec common component
var cs_context = new Object();
cs_context.comps = new Object();

// Object used in trying to size the CS Dialog window approximately the correct size
// The height of the main portion of the page is specific to each CS
cs_context.windowsize = new Object();
cs_context.windowsize.title = 50; // Title array height of CS Dialog including margins
cs_context.windowsize.precs = 32; // Only added if in Advanced mode.
cs_context.windowsize.postcs = 40; // Assumes long labels wrap. 40 per label/checkbox pair.
                                   // Only add if checkbox is visible
cs_context.windowsize.button=  32; // Includes likely button height and padding.
cs_context.isCSDialog = false; //Check if the launched CS Dialog is ATO related or normal CS Dialog

// TODO: Still needs height and flag state to finish computation
cs_context.getCSDHgt = function(compid, cshgt) {
   var cs = cs_context.comps[compid];
   var hgt = 600; // Randon default
   if ( cs != null ) {
       hgt = 60; // Include space for top/bottom borders of the window frame

       hgt += cs_context.windowsize.title + cs_context.windowsize.button;

       // Add estimated height of CS body
       hgt += cshgt;

       // If advanced pulldown visible
       if ( cs["csmode"] == "ADVANCED_MODE" ) hgt += cs_context.windowsize.precs;

       // If replace initially selected
       if ( true ) hgt += cs_context.windowsize.precs;

       // If use default is visible
       if ( true ) hgt += cs_context.windowsize.precs;
   }

   return hgt;
}

function csUpdateCallback(compid, new_csstring, csid, cstypes, csgparams, csparams, menuid, cstext) {
   // Use compid to see if cs usgae is registered
   var ci = cs_context.comps[compid];
   if ( ci != null ) {
      // Component is registered.
      // Save the parameter string for current active menu.
      var cur_a_params = ci.cur_csparams;
      if ( cur_a_params == null ) {
         cur_a_params = ci.cur_csparams = new Object();
      }
      // Save current specific parameters in case same menu launch
      cur_a_params[csid] = csparams;

      // Save global parameters
      ci.csgparams = csgparams;

      // Update active cs
      ci.active_csid = csid;
      ci.active_cs = new_csstring;

      // Update menu entry
      if ( menuid != null && menuid.length > 0 ) {
         // Update the menu entry
         var menuItem = getMenuItem(menuid);
	 if (menuItem != null ) {
            // Toggle it checked state
	    menuItem.toggleRadioChecked();

            // If the userData function exists the set it
            // TODO: I believe I have a different work around for this
            //       so I might remove it. I did it by including it
            //       directly in the opne dialog call.
            if ( menuItem.setUserData != null &&
                 typeof menuItem.setUserData == "function" ) {
               menuItem.setUserData(csparams);
            }
         }
      }
      // Update primary type in case centrcity chnage occured in the dialog
      // You shouldn't need to swap in a new cs menu because
      // centricity will only change in advanced mode.
      // If the user switch back to basic mode then the centricty can't be changed.
      ci['csptype'] = cstypes;

      // Update cs I18N text for Collector Basic mode
      if ( cstext != null ) {
          ci.active_cs_name = cstext.name;
          ci.summary = cstext.summary;
          ci.cdl = cstext.cdl;
      }
      // Enable/Disable any controls
      enableApplyCstoWS(compid);

      // Call app config cs callback
      if ( ci["jscallbackfunc"] != null ) {
           ci.jscallbackfunc(new_csstring);
      }

   }
}
// Return string represeting the active config spec
function getActiveCS(compid) {
   // Find register component objects
    var ci = cs_context.comps[compid];
    if ( ci != null ) {
       return ci.active_cs;
    }
    // As an alternative, we could see if
    // page has only one config spec registered
    // and return the active on of it.
    return null;
}
function getCSMode(compid) {
   // Find register component objects
    var ci = cs_context.comps[compid];
    if ( ci != null ) {
       return ci.csmode;
    }
    // As an alternative, we could see if
    // page has only one config spec registered
    // and return the active on of it.
    return null;
}

function getCSPType(compid) {
   // Find register component objects
    var ci = cs_context.comps[compid];
    if ( ci != null ) {
       return ci.csptype;
    }
    // As an alternative, we could see if
    // page has only one config spec registered
    // and return the csptype on of it.
    return null;
}

// Launch the Config Spec Dialog.
function openCSDialog(compid, hgt, width, csid, cstypes, csoids, csgparams, csparams, menuid, isATOCSDialogLaunched) {

    // Compute hieght and width of the window based on the
    // estimated size of item(s) in the window.
    // The hght argument is the estimation of the space
    // taken the portion of the page specific to the current Config Spec UI.
    var winHgt = cs_context.getCSDHgt(compid, hgt);
    var winWidth = width;
    if ( winWidth == null ) { winWidth = 620; }

    if ( cs_context != null ) {
        // Get context object for this component out of global cs_context object
        var cs_comp = cs_context.comps[compid];
        // Set any flags that might have been changes user
        var csmode = cs_comp['csmode'];

        if ( cs_comp != null ) {
            // Get URL to launch ConfigSpec dialog. Define is cs_context object
            var csurl = cs_context["csdialog_url"];
            // alert('csurl[' + csurl + ']');
            if ( csurl != null ) {
                // Append cscompid and csid to csurl
                if ( csid != null && csid.length > 0 ) {
                  csurl += "&cscompid=" + compid + "&csid=" + csid;
                  // Append type parameters
                  //   If csptype is defined in the component
                  var csptype = cstypes;
                  if ( cs_comp['csptype'] != null ) {
                       // Override type with active type
                       // unless it is a config spec supported
                       // by a single type such as "Effectivity"
                       // TODO: This needs to work genericly
                       //       need to add additional parameter
                       //       to resolve
                       //  For the moment, effectivity is the
                       //   only exception
                       if ( csid != 'effectivity' ) {
                           csptype = cs_comp['csptype'];
                       }
                   }

                  //   it overrides the type set
                  if ( csptype != null && csptype.length > 0 ) {
                     csurl += "&cstypes=" + csptype;
                  }
                  // Append csmode
                  if ( csmode != null && csmode.length > 0 ) {
                     csurl += "&csmode=" + csmode;
                  }
                  if ( csoids != null && csoids.length > 0 ) {
                     // The csoids key should be compatible with
                     // the standard seed logic/keys. For the moment,
                     // we are putting it on the URL but we might
                     // need to convert it to a form submission if
                     // string gets to long. Key is encoded in the
                     // as part of the argument.
                     csurl += "&" + csoids;
                  }

                  // Record the "id" of the launch point so it
                  // can be updated on "OK". If it is null then
                  // the lauching UI does not need an update.
                  // [A select element won't but a Menu will.]
                  if ( menuid != null && menuid.length > 0 ) {
                     csurl += "&csmenuid=" + menuid;
                  }
                  // Global misc parameters - Assumes necessary "&" is part of string
                  var cgp = cs_comp.csgparams;
                  if ( cgp == null || cgp.length == 0 )  {
                    // Global isn't set so use var on argument
                     cgp = csgparams;
                  }
                  if ( cgp != null && cgp.length > 0 ) {
                     if ( cgp[0] != '&' ) {
                        csurl += '&';
                     }
                     csurl += cgp;
                  }

                  // Hold a complete set of encode keys. If we need to
                  // got to a form submission strategy, this might need to be
                  // revisisted. See if an override value set for the component
                  var p = csparams;
                  var cur_a_params = cs_comp.cur_csparams;
                  if ( cur_a_params != null ) {
                     var override = cur_a_params[csid];
                     if ( override != null ) {
                        p = override;
                     }
                  }
                  if ( p != null && p.length > 0 ) {
                     csurl += "&" + p;
                  }


                  if (isATOCSDialogLaunched != null && isATOCSDialogLaunched == 'true') {
                      var activeTabId = getActiveNavTabIdForPart(csoids);
                      if (activeTabId != null) {
                          csurl += "&activeNavCriteriaTabId=" + activeTabId;
                      }

                  }

                  var psb_context = document.getElementById("psb_context");
                  if(psb_context != null) {
                     csurl += "&PSB_CONTEXT="+ psb_context.value;
                  }

                  // Encode the parameters string and append to URL
                  //   - We need to consider a URL length issue and possible
                  //     consider a form submission alternative.
                  //     Shouldn't be an issue unless the number of seed objects
                  //     is large or we introduce the List config spec.
                  //     The current URL arguments are small so we likely only
                  //     to covert to a form startegy if oid string is large.
                  // Name window based on compid and standard dialog name
                  wfWindowOpen(csurl, compid + "_csdialiog", "resizable=yes,scrollbars=yes,menubar=no,toolbar=no,location=no,status=yes,height=" + winHgt + ",width=" + winWidth);

                }
            }
        }
    }
}

// Function to launch Config Spec Dialog (or direct callback) when
// component is generated in the page as a Select element instead
// of a menu
function csExecuteFromSelect(id) {
  // Get the select element
  var oel = document.getElementById(id);
  if ( oel != null ) {
      // Get active value
      jsexpr = oel.value;
      // Value is javascript so eval it to execute it
      try {
         eval(jsexpr);
         // With removal of the "Go", reset select to first element
         if(!cs_context.isCSDialog) {
	     oel.options[0].selected = true;
         }
      }
      catch (e) {
         alert("Exception " + e + "when evaluating " + jsexpr);
      }
  }
  else {
     // This is likely an application.
     alert("ConfigSpec Component Option List not found in the page");
  }

}

function csToggleCSMode(adv, compid, menuid) {


   // Find CS component object
   var ci = cs_context.comps[compid];
   if ( ci != null ) {
      // Menu name (should probably be transmitted from the server)
      var menu_varname = compid + "setcs";
      // Construct new menu to display
      var new_menu = new Array();
      var menuids = null;
      // Simply toggle the menu icon from its current state
      // Make sure to toggle menu state of advanced/basic
      var checked = false;
      if ( menuid != null ) {
          var menuItem = getMenuItem(menuid);
          if (menuItem != null ) {
            // Simply toggle menu state individual
            checked = menuItem.toggleChecked();
          }
	      else {
			// If no menuitem is found  processing options
			// popup may be in use. In this case use sys_default_radio, if it exists, to
			// determine checked value.
			var sys_default_radio = document.getElementById('cs_use_sys_default');
			if (sys_default_radio != null) {
				// sys_default_radio.checked value of true indicates BASIC_MODE; not checked
				// indicates ADVANCED_MODE. Same logic used in updateAdvancedProcessingOptions.
				// Local var checked value of true is used to indicate ADVANCED_MODE; unchecked
				// indicates BASIC_MODE.
				checked = !sys_default_radio.checked;
			}
		  }
      }

      if ( checked ) {
         // Advanced mode
         ci.csmode = "ADVANCED_MODE";
         menuids = ci.menus.ADVANCED_MODE;
      }
      else {
         // Basic mode. Swap in menu for primary type
         ci.csmode = "BASIC_MODE";
         if ( ci.csptype != null ) {
            menuids = ci.menus[ci.csptype];
         }
      }
      // Get submenu and make sure child menu items have a reference to it
      // This is to allow toggle a checkbox a group of items
      var me = getMenuItem(menu_varname);

      // It is "possible" that the submenu might not have an id in which
      // case we would need to find the "parent" submenu by examining the
      // registered children. I "might" need to add code here to
      // do that rather then depend on getmenuItem call.
      if ( me == null ) {
         // Use workaround strategy to determine parent menu
         // At least "one" of the menu items MUST point
         // to the corrent parent menu
         for ( var n = 0; n < menuids.length; n++ ) {
            var mi = menuids[n];
            if ( ! (mi instanceof menuSeparator) ) {
               var mir = getMenuItem(mi);
              if (mir != null && mir.parent != null ) {
                 me = mir.parent;
                 break;
              }
            }
         }
      }

      // Add workspace menu if it exists
      if ( menuids != null ) {
         // Create new menu array out already recognised menuids
         for ( var n = 0; n < menuids.length; n++ ) {
           var mi = menuids[n];
           if ( mi instanceof menuSeparator ) {
              new_menu.push(mi);
           }
           else {
              var mir = getMenuItem(mi);
              if (mir && mir.parent == null ) {
                 mir.parent = me;
              }
              if ( mir != null ) {
                 new_menu.push(mir);
              }
           }
         }
      }

      // Reset javascript menu array object - global variable in the page
      if ( me ) {
          if ( new_menu != null ) {
             var evalstr = menu_varname + "= new_menu;";
             eval(evalstr);
          }

          //  Reset menuItems array assigned to the submenu.
          me.menuItems = new_menu;
      }

      // It is possible for both menu and/or select element to be in the
      // same page (Tabs in collector case).
      // Update the select element if it is there
      updateCsSelectEl(compid, ci);


   }
   else {
      alert("ConfigSpec component Options menu in page without ConfigSpecComponent");
   }

}
function updateCsSelectEl(compid, ci) {
   // See if <select> element is in the page
   if ( ci == null) return;
   var se = document.getElementById( compid + "_csselect");
   if ( se != null ) {
      // Find option to insert any options that need to be visible.
      // If you can find the "Use Workspace" entry it should be before it
      // else it is simply the end of the element
      var usewsid =  compid + "setcsuseWSConfigSpec";

      // Loop on options to find correct place to insert
      // any new entries.
      var ops =  se.options;
      var insertb = null;
      // Can't use getElementById in this function since the <span> element
      // holding the menu and the option element have the same id.
      // This is a bug but if I try to change it I will break trail files.
      // Since the select element is unique, build your own id map
      // from the options array.
      var oimap = new Object();
      for ( var i = 1; i < ops.length; i ++ ) {
         var o = ops[i];
         var oi = o.id;
         if ( oi != null && oi != "separator") {
             oimap[oi] = o;
             if ( oi == usewsid ) {
                // In theory, use ws should NEVER be the first entry
                // which is why loop starts a
                insertb = o;
             }
         }
      }

      var v = null; // Array of ids of items to make visible
      var h = null; // Array of ids of items to hide if not in visible list
      if ( ci.csmode == "ADVANCED_MODE" ) {
         // Advanced mode
         v = ci.menus.ADVANCED_MODE;
      }
      else {
         // Basic mode. Swap in ids for primary type
         var p = ci.csptype;
         if ( p != null ) {
            // If CAD Doc
            if ( p == "wt.epm.EPMDocument") {
               v = ci.menus["wt.epm.EPMDocument"];
               h = ci.menus["wt.part.WTPart"];
            }
            else if ( p == "wt.part.WTPart" ) {
               v = ci.menus["wt.epm.EPMDocument"];
               h = ci.menus["wt.part.WTPart"];
            }
         }
      }

       // You would expect to use the id information to show/hide
       // option elements children of the select element
       // EXCEPT this does not work on IE(6 or 7). It completely
       // ignores the disable and style="display: none;" attributes
       // So we need to delete and create as needed.

       // If id arrays ar enull then not a valid type. Simply exit.
       if ( v == null && h == null ) return;

       var vels = new Object();
       if ( v != null ) {
          // Make sure all the elements are visible.
          // If not then add them to the select element
          for ( var i = 0; i < v.length; i ++ ) {
              // See if it is in the page. If it is then it is visible.
              var opid  = v[i];
              // Watch for menu separators. Skip it
              if ( typeof opid == 'string' ) {
                  vels[opid] = true; // Add it to map of visible elements.
                  var oel = oimap[opid];
                  if ( oel == null ) {
                     // Get object that holds options values
                     var optv = null;
                     var savede = ci.selects;
                     if ( savede != null) {
                        optv = savede[opid];
                     }
                     // If it is null try "notshown" menus definitions
                     if ( optv == null && ci.hasOwnProperty("menus")) {
                        var me = ci.menus["notshown"];
                        // This is an array. Loop thru it
                        if ( me != null ) {
                           for ( var k = 0; k < me.length; k ++ ) {
                               if ( me[k].id == opid ) {
                                  // Found id
                                  optv = new Object();
                                  optv.id = opid;
                                  optv.value = me[k].onclick;
                                  optv.text = me[k].label;
                                  break;
                               }
                           }
                        }
                     }
                     // Add it
                     if ( optv != null ) {
                         var newopt = document.createElement("OPTION");
                         newopt.setAttribute("id", optv.id);
                         newopt.setAttribute("value", optv.value);
                         //var ntext = document.createTextNode(optv.text);
                         //newopt.appendChld(ntext);
                         newopt.innerHTML = optv.text;
                         se.insertBefore(newopt,insertb);
                     }

                  }
              }
          }
       }
       if ( h != null ) {
          // Hide (remove) an elements that a in hide ids
          // and not in visible ids.
          for ( var i = 0; i < h.length; i ++ ) {
               var opid = h[i];
               if ( typeof opid == 'string' && !vels.hasOwnProperty(opid) ) {
                  // Again, can't use getElementById because of duplicate id bug
                  var oel = oimap[opid];;
                  if ( oel != null ) {
                     // Save it id, value, and text into an object in case
                     // we need to redisplay it
                     if ( ci["selects"] == null ) {
                        ci.selects = new Object();
                     }
                     var savede = ci.selects;
                     var optv = new Object();
                     optv.id = oel.id; optv.value = oel.value; optv.text = oel.innerHTML;
                     savede[opid] = optv;
                     // Remove it from the page
                     se.removeChild(oel);
                  }
               }
           }
       }

   }

}

function launchAdvProcessingOptions(compId){
	//create the popup to be shown to user
	//display it below the options link
    var pd = new PopupDef("adv_process_options")
    pd.width = 352;
    pd.height = 120;
    pd.left = 100;
    pd.top = 100;
    pd.draggable = true;

	var isAdvMode = cs_context.comps[compId]['csmode'] == "ADVANCED_MODE";

    var html = new Array;
    html.push("<DIV style='margin:10px;'>");
	html.push("<DIV class='propTitle' style='display:inline'>");
	html.push(cs_context.uilabels["processing_type"]);
	html.push("</DIV>");
	html.push("<DIV class='propValue'>");
	html.push("<INPUT type='radio' name='processing_option' value='use_default' id='cs_use_sys_default' " + (isAdvMode ? "" : "CHECKED") + ">");
	html.push(cs_context.uilabels["use_sys_default"]);
	html.push("</INPUT><BR>");
	html.push("<INPUT type='radio' name='processing_option' value='bypass_default' id='cs_bypass_sys_default' " + (isAdvMode ? "CHECKED" : "") + ">");
	html.push(cs_context.uilabels["bypass_sys_default"])
	html.push("</INPUT>");
	html.push("</DIV>");
	html.push("</DIV>");
   	html.push('<div style="margin:10px;">');
	html.push("<button id='cs_adv_processing_ok' onclick='javascript:updateAdvancedProcessingOptions(\"" + compId + "\");' class='enabledBtn'>");
	html.push(cs_context.uilabels["ok"]);
	html.push("</button>");
	html.push("<button id='cs_adv_processing_cancel' onclick='javascript:closeAdvancedProcessingOptions();' class='enabledBtn'>");
	html.push(cs_context.uilabels["cancel"]);
	html.push("</button>");
    html.push("</div>");

    var pdel = displayWindow(pd, html.join(""), null, cs_context.uilabels["adv_processing_options"]);
    centerPopupInWindow(pdel); //center it in window
}

function updateAdvancedProcessingOptions(compId){
	var sys_default_radio = document.getElementById('cs_use_sys_default');
	var currMode = cs_context.comps[compId]['csmode'];
	var newMode = (sys_default_radio.checked ? "BASIC_MODE" : "ADVANCED_MODE");
	if (currMode != newMode) {
            // Call toggle mode function - updates javascript, select and menu
            csToggleCSMode(newMode, compId, compId + "optsadvancedCsOption");
	}
	closeAdvancedProcessingOptions();
}

function closeAdvancedProcessingOptions(){
	closeDynPopup("adv_process_options");
}

function getCSI18NText(compid) {
   // This is per component.
   var cstext = new Object();
   var ci = cs_context.comps[compid];
   if ( ci != null ) {
      cstext.name = ci.active_cs_name;;
      cstext.summary = ci.summary; // NOT USED. Intended to hold long description of Config Spec.
      cstext.cdl = ci.cdl
   }
   return cstext;
}
function enableApplyCstoWS(compid) {
   // The workspace supports only some of the configured config specs
   // Supported: latest, baseline and effectivity.
   var valid = false;
   var ci = cs_context.comps[compid];
   var csid = ci.active_csid;
   var p = ci.csptype;
   var dups = csid == "latest" || csid == "baseline";
   if ( p == "wt.epm.EPMDocument" ) {
      valid = dups;
   }
   else if ( p == "wt.part.WTPart" ) {
      valid = dups || csid == "effectivity";
   }

   // Disable/enabled select entry if in page
   // Because of dup id bug, need to get it by looping on select options
   // Might get menu <span> by accident from document.getElementById
   var se = document.getElementById( compid + "_csselect");
   if ( se != null ) {
       var id = compid + "setcs" + "applyConfigToWs";
       var ops =  se.options;
       var opt = null;
       for ( var i = 0; i < ops.length; i ++ ) {
           if ( ops[i].id == id ) var opt = ops[i];
       }
       if ( opt != null ) {
          if ( valid) {
             opt.removeAttribute('disabled');
          }
          else {
             // disabled property has no value but need an argument for setAttribute to work
             opt.setAttribute('disabled', 'true');
          }
       }
   }
   // Disable/enabled menu entry
   if ( typeof getMenuItem != "undefined") {
      var me = getMenuItem(id);
      if ( me != null ) {
         me.enabled = valid;
      }
   }
}
function applyCSToWS(compid,wsname) {
   // Submit workspace and active CS thru task iframe. No UI necessary.
   var iframename = 'IncrementalDataIFrame';
   var fname = "cs_to_ws_form";
   var iframe = document.getElementById(iframename);
   var ci = cs_context.comps[compid];

   // Make sure option for apply to workspace is not disabled.
   // Simple workaround to the fact that IE ignore disable property.
   // But if it is set on option element then don't run action
   var oe = document.getElementById( compid + "setcsapplyConfigToWs");
   if ( oe == null ) return;
   // d should be returned as null if it is not on the element
   // but IE seems to return false. Sigh.
   // So it if it not null and true then don't execute.
   var d = oe.getAttribute("disabled");
   if ( d != null && d) return;

   if ( ci != null && iframe != null ) {
      // We have the iframe so we can target it
      // Look for the form element
      var fel = document.getElementById(fname);
      if ( fel == null ) {
         // Form is missing - append it to the end of the page.
         fel = document.createElement("FORM");
         fel.setAttribute("name", fname);
         fel.setAttribute("id", fname);
         fel.setAttribute("method", "POST");
         fel.setAttribute("action", cs_context.cstowsurl);
         fel.setAttribute("target","IncrementalDataIFrame");
         fel.setAttribute("style", "display: none;");
         document.body.appendChild(fel);
      }
      // Append workspace and cs_string to form
      appendFormHiddenInput(fel, "cs_ws_string",  ci.active_cs);
      appendFormHiddenInput(fel, "cs_ws_ptype",  ci.csptype);
      appendFormHiddenInput(fel, "cs_target_ws", wsname);

      // Submit the form
      fel.submit();
   }
}

function displaySelectedCSDialog(csid) {
   if (document.getElementById("latest")) {
       document.getElementById("latest").style.display="none";
   }
   if (document.getElementById("effectivity")) {
       document.getElementById("effectivity").style.display="none";
   }
   if (document.getElementById("baseline")) {
       document.getElementById("baseline").style.display="none";
   }
   if (document.getElementById("incorpdate")) {
       document.getElementById("incorpdate").style.display="none";
   }

   if ("latest".match(csid)) {
       document.getElementById("latest").style.display="block";
       setCSDialogContextForlatest();
       setCSDialogKeysForlatest();
       csEnableOK();
   } else if ("effectivity".match(csid)) {
       document.getElementById("effectivity").style.display="block";
       setCSDialogContextForeffectivity();
       setCSDialogKeysForeffectivity();
       csEnableOK();
   } else if ("baseline".match(csid)) {
       document.getElementById("baseline").style.display="block";
       setCSDialogContextForbaseline();
       setCSDialogKeysForbaseline();
       if (document.getElementById("mbid").disabled) {
           htmlcompDisableButton('csOK:Button');
       } else {
           csEnableOK();
       }
   } else if ("incorpdate".match(csid)) {
       document.getElementById("incorpdate").style.display="block";
       setCSDialogContextForincorpdate();
       setCSDialogKeysForincorpdate();
       csEnableOK();
   }

   if (window.appendToContextObjectFilterValues) {
	   appendToContextObjectFilterValues();
   }

   document.getElementById("csid").value = csid;

}

function getActiveNavTabIdForPart(csoids) {
   //This function is for retrieving last active tab Id for a part in the filtering UI.
   //Last active tabId is stored in tomcat session.
   //Input parameter csoids contains oid of the part.
   if ( csoids != null && csoids.length > 0 ) {
    try {
        var tabID = null;
        var oidParam = csoids.split('=');
        var part = oidParam[1];
        var cname = "ATO_TAB_"+ part;
        return getCookieByName(cname);

    } catch ( e ) {
        alert(e);
        return null;
    }
  }
  return null;

}

//venkee
function getCookieByName(cookieName) {
    var value;
    if(document.cookie) {
        var cookies = document.cookie.split(";");
        for(var i=0;i<cookies.length;i++) {
            if(cookies[i].indexOf(cookieName) != -1 ) {
                var cookiePair = cookies[i].split("=");
                value = cookiePair[1];                
                break;
            }
        }
    }
    
    return value;

}
// Launch the New GWT Config Spec Dialog.
function newCSDialog(compid, hgt, width, csid, cstypes, csoids, csgparams, csparams, menuid, isATOCSDialogLaunched, csurl) {

    // Compute hieght and width of the window based on the
    // estimated size of item(s) in the window.
    // The hght argument is the estimation of the space
    // taken the portion of the page specific to the current Config Spec UI.
    var winHgt = cs_context.getCSDHgt(compid, hgt);
    var winWidth = width;
    if ( winWidth == null ) { winWidth = 620; }

    if ( cs_context != null ) {
        // Get context object for this component out of global cs_context object
        var cs_comp = cs_context.comps[compid];
        // Set any flags that might have been changes user
        var csmode = cs_comp['csmode'];

        if ( cs_comp != null ) {
            // Get URL to launch ConfigSpec dialog. Define is cs_context object
            //var csurl = cs_context["csdialog_url"];
            // alert('csurl[' + csurl + ']');
            if ( csurl != null ) {
                // Append cscompid and csid to csurl
                if ( csid != null && csid.length > 0 ) {
                  csurl += "&cscompid=" + compid + "&csid=" + csid;
                  // Append type parameters
                  //   If csptype is defined in the component
                  var csptype = cstypes;
                  if ( cs_comp['csptype'] != null ) {
                       // Override type with active type
                       // unless it is a config spec supported
                       // by a single type such as "Effectivity"
                       // TODO: This needs to work genericly
                       //       need to add additional parameter
                       //       to resolve
                       //  For the moment, effectivity is the
                       //   only exception
                       if ( csid != 'effectivity' ) {
                           csptype = cs_comp['csptype'];
                       }
                   }

                  //   it overrides the type set
                  if ( csptype != null && csptype.length > 0 ) {
                     csurl += "&cstypes=" + csptype;
                  }
                  // Append csmode
                  if ( csmode != null && csmode.length > 0 ) {
                     csurl += "&csmode=" + csmode;
                  }
                  if ( csoids != null && csoids.length > 0 ) {
                     // The csoids key should be compatible with
                     // the standard seed logic/keys. For the moment,
                     // we are putting it on the URL but we might
                     // need to convert it to a form submission if
                     // string gets to long. Key is encoded in the
                     // as part of the argument.
                     csurl += "&" + csoids;
                  }

                  // Record the "id" of the launch point so it
                  // can be updated on "OK". If it is null then
                  // the lauching UI does not need an update.
                  // [A select element won't but a Menu will.]
                  if ( menuid != null && menuid.length > 0 ) {
                     csurl += "&csmenuid=" + menuid;
                  }
                  // Global misc parameters - Assumes necessary "&" is part of string
                  var cgp = cs_comp.csgparams;
                  if ( cgp == null || cgp.length == 0 )  {
                    // Global isn't set so use var on argument
                     cgp = csgparams;
                  }
                  if ( cgp != null && cgp.length > 0 ) {
                     if ( cgp[0] != '&' ) {
                        csurl += '&';
                     }
                     csurl += cgp;
                  }

                  // Hold a complete set of encode keys. If we need to
                  // got to a form submission strategy, this might need to be
                  // revisisted. See if an override value set for the component
                  var p = csparams;
                  var cur_a_params = cs_comp.cur_csparams;
                  if ( cur_a_params != null ) {
                     var override = cur_a_params[csid];
                     if ( override != null ) {
                        p = override;
                     }
                  }
                  if ( p != null && p.length > 0 ) {
                     csurl += "&" + p;
                  }


                  if (isATOCSDialogLaunched != null && isATOCSDialogLaunched == 'true') {
                      var activeTabId = getActiveNavTabIdForPart(csoids);
                      if (activeTabId != null) {
                          csurl += "&activeNavCriteriaTabId=" + activeTabId;
                      }

                  }

                  var psb_context = document.getElementById("psb_context");
                  if(psb_context != null) {
                     csurl += "&PSB_CONTEXT="+ psb_context.value;
                  }

                  // Encode the parameters string and append to URL
                  //   - We need to consider a URL length issue and possible
                  //     consider a form submission alternative.
                  //     Shouldn't be an issue unless the number of seed objects
                  //     is large or we introduce the List config spec.
                  //     The current URL arguments are small so we likely only
                  //     to covert to a form startegy if oid string is large.
                  // Name window based on compid and standard dialog name
                  wfWindowOpen(csurl, compid + "_csdialiog", "resizable=yes,scrollbars=yes,menubar=no,toolbar=no,location=no,status=yes,height=" + winHgt + ",width=" + winWidth);

                }
            }
        }
    }
}