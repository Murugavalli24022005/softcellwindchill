/**
 * JS file with Move Up and Down action handlers and validators for Option Pool and Option Set.
 * 
 * handleTreeRowClick() is used for implementing muli select on OCM tree.
 * 
 * handleMoveUpClick() and handleMoveDownCLick is called from Optionmanager
 * 
 * @author:vupadhyay
 */
var multipleUpValidationMessage = "com.ptc.windchill.option.optionResource.MOVE_UP_MULTIPLE_SELECTED_VALIDATION_MESSAGE";
var singleUpValidationMessage = "com.ptc.windchill.option.optionResource.MOVE_UP_FIRST_SELECTED_VALIDATION_MESSAGE";
var singleDownValidationMessage = "com.ptc.windchill.option.optionResource.MOVE_DOWN_LAST_SELECTED_VALIDATION_MESSAGE";
var multipleDownValidationMessage = "com.ptc.windchill.option.optionResource.MOVE_DOWN_MULTIPLE_SELECTED_VALIDATION_MESSAGE";
var moveRootSelectedValidation = "com.ptc.windchill.option.optionResource.MOVE_ROOT_SELECTED_VALIDATION_MESSAGE";
var noNodeSelectedValidation = "com.ptc.windchill.option.optionResource.NO_NODE_SELECTED_VALIDATION_MESSAGE";
var sortByDefaultOrder = "com.ptc.windchill.option.optionResource.SORT_BY_DEFAULT_ORDER";

var moveDownAction = "moveDownAction";
var moveUpAction = "moveUpAction";
var orderColumn = "sequenceOrder";

var moveUpButton;
var moveDownButton;
var moveUpButtonDropDown;
var moveDownButtonDropDown;
var enableOrderButton;
var disableOrderButton;
var enableOrderButtonDropDown;
var disableOrderButtonDropDown;
var manageChoicesButton;
var manageChoicesButtonDropDown;

var secondLevelSelected = [];
var thirdLevelSelected = [];
var fourthLevelSelected = [];

var optionType = "com.ptc.windchill.option.model.Option";
var groupType = "com.ptc.windchill.option.model.Group";
var choiceType = "com.ptc.windchill.option.model.Choice";

function orderCompare(c1, c2, row1, row2) {
    var num1 = parseFloat(c1);
    var num2 = parseFloat(c2);
    if(num1==0 && num2==0){
        var n1= getOptionName(row1);
        var n2 = getOptionName(row2);
        return jsca.compare(n1,n2);
    }
    if(num1==0){
        return 1;
    }else if(num2==0){
        return -1;
    }    
    return jsca.compare(num1, num2);
}

function getOptionName(row){
    if(row.data){
        if(row.data.optionName2){
            return row.data.optionName2;
        }
    }
    return '';
}

function handleNodeCollapse(store, row) {
    collapseChildNodes(store, row);
}

function collapseChildNodes(store, parentNode) {
    if (store.hasChildNodes(parentNode)) {
        var childNodes = store.getNodeChildren(parentNode);
        childNodes.forEach(function(childNode) {
            store.jsca_table.getSelectionModel().deselectRow(childNode._index);
            collapseChildNodes(store, childNode);
        });
    }
}

// multi select on ctrl+click
function handleTreeRowClick(grid, rowIndex, event) {
    var selectionmodel = grid.getSelectionModel();
    if (event.ctrlKey) {
        if (selectionmodel.isSelected(rowIndex)) {
            selectionmodel.deselectRow(rowIndex);
            PTC.jca.table.Utils.unfocusRow(grid);
        } else {
            selectionmodel.selectRow(rowIndex, true);
        }
    } else if (event.shiftKey && selectionmodel.getCount() > 0) {
        selectionmodel.selectRange(rowIndex, selectionmodel.getSelected()._index);
    } else {
        selectionmodel.selectRow(rowIndex);
    }
}

function handleMoveUpClick(moveButton, table) {
    if (validateRootNode(table) && validateMoveUp(table)) {
        var selModel = table.getSelectionModel();
        if (selModel.hasSelection()) {
            selections = selModel.getSelections();
            if (selections.length > 0) {
                sortAscending(selections);
                var params = getParametersForMoveAction(table, selections, moveUpAction);
                callMoveActionHandlerAsync(table, params);
            }
        }
    }
}

function handleMoveDownClick(moveButton, table) {
    if (validateRootNode(table) && validateLastNode(table) && validateMoveDown(table)) {
        var selModel = table.getSelectionModel();
        if (selModel.hasSelection()) {
            selections = selModel.getSelections();
            if (selections.length > 0) {
                sortDescending(selections);
                var params = getParametersForMoveAction(table, selections, moveDownAction);
                callMoveActionHandlerAsync(table, params);
            }
        }
    }
}

function getParametersForMoveAction(table, selections, moveAction) {
    var params = {};
    params.moveAction = moveAction;
    params.root = getRootNodeMetaData(table);
    params.selections = getRequestParameterJSON(table, selections, moveAction);
    return params;
}

function getRequestParameterJSON(table, selections, action) {
    var params = {};
    var i = 0;
    selections.forEach(function(row) {
        var metaData = getMetatDataForAjaxRequest(row);
        params[i++] = metaData;
    });
    return PTC.JSBridge.Util.JSON.stringify(params);
}

function getMetatDataForAjaxRequest(row) {
    var metaData = {};
    var parentRow = row.store.getNodeParent(row);
    if (parentRow) {
        if (parentRow._index != 0) {
            var grandParent = row.store.getNodeParent(parentRow);
            metaData.grandParentOid = grandParent.data.oid;
        }
        metaData.parentOid = parentRow.data.oid;
    }
    metaData.oid = row.data.oid;
    metaData.sequenceOrder = row.data.sequenceOrder;
    return metaData;
}

function callMoveActionHandlerAsync(table, params) {
    disableMoveButtons();
    Ext.Ajax.request({
        url: 'ptc1/ocm.performMoveAction',
        params: params,
        method: "post",
        success: function(response) {
            var responsetxt = response.responseText;
            var OptionItemOrderMap = JSON.parse(responsetxt);
            updateOptionItemSortOrder(OptionItemOrderMap);
            sortTableByColumn(table, orderColumn);
            enableMoveButtons();
        },
        failure: function(response) {
            enableMoveButtons();
        }
    });
}

function sortAscending(selections) {
    selections.sort(function(row1, row2) {
        return row1._index - row2._index;
    });
}
function sortDescending(selections) {
    selections.sort(function(row1, row2) {
        return row2._index - row1._index;
    });
}

function getJsonMetaData(row) {
    var metaData = getMetatDataForAjaxRequest(row);
    return PTC.JSBridge.Util.JSON.stringify(metaData);
}

function getRootNodeMetaData(table) {
    var root = table.store.data.itemAt(0);
    var rootMeta = getMetatDataForAjaxRequest(root);
    return PTC.JSBridge.Util.JSON.stringify(rootMeta);
}

function updateOptionItemSortOrder(OptionItemOrderMap) {
    setObjectEntries();
    Object.entries(OptionItemOrderMap).each(function(optionItemOrder) {
        var optionItemORVR = optionItemOrder[0].replace("{", "").replace("}", "");
        var optionItemORVRarray = optionItemORVR.split("=");
        var optionItemOR = optionItemORVRarray[0];
        var optionItemVR = optionItemORVRarray[1];
        var order = optionItemOrder[1];
        var row = getRowByOid(optionItemOR, optionItemVR);
        if (row) {
            row.data.sequenceOrder = order;
            row.commit();
        }
    });
}

function setObjectEntries() {
    if (!Object.entries) {
        Object.entries = function(obj) {
            var ownProps = Object.keys(obj), i = ownProps.length, resArray = new Array(i); // preallocate the Array
            while (i--)
                resArray[i] = [ownProps[i], obj[ownProps[i]]];
            return resArray;
        }
    }
}

function getRowByOid(objectRef, versionRef) {
    var row = OPTIONMANAGER.findRowByUniqueId(versionRef);
    if (row) {
        return row;
    }
    return OPTIONMANAGER.findRowByUniqueId(objectRef);
}

// --------------Validation starts ----------------------------------//

// validates move up action
function validateMoveUp(table) {
    var selectedRows = table.getSelectionModel().getSelections();
    if (selectedRows.length == 0) {
        JCAAlert(noNodeSelectedValidation);
        return false;
    }
    if (selectedRows.length == 1) {
        return validateSingle(table, selectedRows[0], moveUpAction, singleUpValidationMessage);
    } else {
        return validateMultiple(table, selectedRows, moveUpAction, multipleUpValidationMessage);
    }
    return true;
}

// validates move down action
function validateMoveDown(table) {
    var selectedRows = table.getSelectionModel().getSelections();
    if (selectedRows.length == 0) {
        JCAAlert(noNodeSelectedValidation);
        return false;
    }
    if (selectedRows.length == 1) {
        return validateSingle(table, selectedRows[0], moveDownAction, singleDownValidationMessage);
    } else {
        return validateMultiple(table, selectedRows, moveDownAction, multipleDownValidationMessage);
    }
    return true;
}

// validates multiple selection, by invoking validateSingle
function validateMultiple(table, selectedRows, action, validationMessage) {
    if (validateLevels(table, validationMessage)) {
        selectedRows = getRemainingSelectedRows();
        for (var i = 0; i < selectedRows.length; i++) {
            var selectedRow = selectedRows[i];
            if (!validateSingle(table, selectedRow, action, validationMessage)) {
                return false;
            }
        }
    } else {
        return false;
    }
    return true;
}

// if moveDown action check for next sibling,
// if moveUp action check for previous sibling,
// if not found then validation fails and returns false;
function validateSingle(table, selectedRow, action, validationMessage) {
    var isValid;
    if (action == moveDownAction) {
        isValid = table.store.hasNextSiblingNode(selectedRow);
    } else if (action == moveUpAction) {
        isValid = table.store.hasPrevSiblingNode(selectedRow);
    }
    if (!isValid) {
        JCAAlert(validationMessage);
        return false;
    }
    return true;
}

/*
 * 1. populate all global variables according to their level in tree 2. if 2nd level variable has data that mean group
 * or option was selected 2.1 iterate through all selected 2nd level selected row 2.1.1 if all or no child of selected
 * row is selected then return true, false otherwise, 2.1.2 if 3rd level selection has children, verify that all or no
 * children selected. 2.1.3 filter out and remove children 3rd level and 4th level rows from global variables. 2.2
 * verify that 3rd level and 4th level selected global variables are empty, if not that means that children from other
 * non selected 2nd level rows was selected and return false; 2.3. call validate single for remaining selected 2nd level
 * rows.
 */
function validateLevels(table, validationMessage) {
    populateSelectedRowsByLevel(table);
    filterFourthLevelSelectedChildren(table);
    filterThirdLevelSelectedChildren(table);
    if (secondLevelSelected.length > 0) {
        return validateSecondLevelRows(table, validationMessage);
    } else if (thirdLevelSelected.length > 0) {
        if (validateThirdLevelSelection(table, thirdLevelSelected, validationMessage)) {
            if (fourthLevelSelected.length != 0 && isOptionSelectedThirdLevel()) {
                JCAAlert(validationMessage);
                return false;
            }
            if (isOptionSelectedThirdLevel() && isChoiceSelectedThirdLevel()) {
                JCAAlert(validationMessage);
                return false;
            }
            return true;
        } else {
            return false;
        }
    }
    return true;
}

function validateSecondLevelRows(table, validationMessage) {
    for (var i = 0; i < secondLevelSelected.length; i++) {
        var secondLevelRow = secondLevelSelected[i];
        var thirdLevelSelectedChildren = getSelectedChildren(table, secondLevelRow);
        var totalThirdLevelChildren = table.store.getNodeChildren(secondLevelRow);
        if (thirdLevelSelectedChildren.length != 0
                && thirdLevelSelectedChildren.length != totalThirdLevelChildren.length) {
            JCAAlert(validationMessage);
            return false;
        } else {
            if (validateThirdLevelSelection(table, thirdLevelSelectedChildren, validationMessage)) {
                thirdLevelSelected = filterArray(thirdLevelSelected, thirdLevelSelectedChildren);
            } else {
                return false;
            }
        }
    }
    if (secondLevelSelected.length != 0 && fourthLevelSelected.length != 0) {
        JCAAlert(validationMessage);
        return false;
    }
    if (thirdLevelSelected.length != 0 || fourthLevelSelected.length != 0) {
        if (isOptionSelectedThirdLevel() && isGroupSelected()) {
            JCAAlert(validationMessage);
            return false;
        }
        return true;
    }
    return true;
}

function validateThirdLevelSelection(table, thirdLevelSelectedRows, validationMessage) {
    for (var j = 0; j < thirdLevelSelectedRows.length; j++) {
        var thirdLevelSelectedRow = thirdLevelSelectedRows[j];
        var fourthLevelSelectedChildren = getSelectedChildren(table, thirdLevelSelectedRow);
        var allFourthLevelRows = table.store.getNodeChildren(thirdLevelSelectedRow);
        if (fourthLevelSelectedChildren.length != 0 && fourthLevelSelectedChildren.length != allFourthLevelRows.length) {
            JCAAlert(validationMessage);
            return false;
        } else {
            fourthLevelSelected = filterArray(fourthLevelSelected, fourthLevelSelectedChildren);
        }
    }
    return true;
}

function validateRootNode(table) {
    var root = table.store.data.itemAt(0);
    if (table.getSelectionModel().isSelected(root)) {
        JCAAlert(moveRootSelectedValidation);
        return false;
    }
    return true;
}

function validateLastNode(table) {
    var lastIndex = table.store.data.items.length - 1;
    var lastNode = table.store.data.itemAt(lastIndex);
    if (table.getSelectionModel().isSelected(lastNode)) {
        JCAAlert(singleDownValidationMessage);
        return false;
    }
    return true;
}

function getRemainingSelectedRows() {
    var remainingSelectedRows = [];
    remainingSelectedRows = secondLevelSelected.concat(thirdLevelSelected).concat(fourthLevelSelected);
    return remainingSelectedRows;
}

function filterThirdLevelSelectedChildren(table) {
    for (var i = 0; i < secondLevelSelected.length; i++) {
        var secondLevelRow = secondLevelSelected[i];
        var thirdLevelSelectedChildren = getSelectedChildren(table, secondLevelRow);
        var totalThirdLevelChildren = table.store.getNodeChildren(secondLevelRow);
        if (thirdLevelSelectedChildren.length == totalThirdLevelChildren.length) {
            thirdLevelSelected = filterArray(thirdLevelSelected, thirdLevelSelectedChildren);
        }
    }
}

function filterFourthLevelSelectedChildren(table) {
    for (var i = 0; i < thirdLevelSelected.length; i++) {
        var thirdLevelRow = thirdLevelSelected[i];
        var fourthLevelSelectedChildren = getSelectedChildren(table, thirdLevelRow);
        var totalfourthLevelChildren = table.store.getNodeChildren(thirdLevelRow);
        if (fourthLevelSelectedChildren.length == totalfourthLevelChildren.length) {
            fourthLevelSelected = filterArray(fourthLevelSelected, fourthLevelSelectedChildren);
        }
    }
}

function filterArray(arrayToFilter, rowsToRemove) {
    var filteredRows = [];
    for (var i = 0; i < arrayToFilter.length; i++) {
        row = arrayToFilter[i];
        if (isNotInArray(rowsToRemove, row)) {
            filteredRows.push(row);
        }
    }
    return filteredRows;
}

function isNotInArray(rowsToRemove, row) {
    for (var i = 0; i < rowsToRemove.length; i++) {
        if (rowsToRemove[i] == row) {
            return false;
        }
    }
    return true;
}

function getSelectedChildren(table, row) {
    var selectedChildren = [];
    var selectionModel = table.getSelectionModel();
    var allChildren = table.store.getNodeChildren(row);
    allChildren.forEach(function(row) {
        if (selectionModel.isSelected(row)) {
            selectedChildren.push(row);
        }
    });
    return selectedChildren;
}

function populateSelectedRowsByLevel(table) {
    secondLevelSelected = [];
    thirdLevelSelected = [];
    fourthLevelSelected = [];
    table.getSelectionModel().getSelections().forEach(function(selectedRow) {
        if (selectedRow.item._level == 2) {
            secondLevelSelected.push(selectedRow);
        } else if (selectedRow.item._level == 3) {
            thirdLevelSelected.push(selectedRow);
        } else if (selectedRow.item._level == 4) {
            fourthLevelSelected.push(selectedRow);
        }
    });
}

function isGroupSelected() {
    for (var i = 0; i < secondLevelSelected.length; i++) {
        var secondLevelRow = secondLevelSelected[i];
        var oid = OPTIONMANAGER.getObjectTypeFromOid(secondLevelRow.data.oid);
        if (oid == groupType) {
            return true;
        }
    }
    return false;
}

function isOptionSelectedSecondLevel() {
    for (var i = 0; i < secondLevelSelected.length; i++) {
        var secondLevelRow = secondLevelSelected[i];
        var oid = OPTIONMANAGER.getObjectTypeFromOid(secondLevelRow.data.oid);
        if (oid == optionType) {
            return true;
        }
    }
    return false;
}

function isOptionSelectedThirdLevel() {
    for (var i = 0; i < thirdLevelSelected.length; i++) {
        var thirdLevelRow = thirdLevelSelected[i];
        var oid = OPTIONMANAGER.getObjectTypeFromOid(thirdLevelRow.data.oid);
        if (oid == optionType) {
            return true;
        }
    }
    return false;
}

function isChoiceSelectedThirdLevel() {
    for (var i = 0; i < thirdLevelSelected.length; i++) {
        var thirdLevelRow = thirdLevelSelected[i];
        var oid = OPTIONMANAGER.getObjectTypeFromOid(thirdLevelRow.data.oid);
        if (oid == choiceType) {
            return true;
        }
    }
    return false;
}

// --------------Validation ends ----------------------------------//

// ---------------- Remove Sort aka sort by default order--------------------------//

var currentTable;

function addListnerOnTableHMenu() {
    if (currentTable) {
        // fix for SPR 9328231
        var headerColumn = currentTable.view.hmenu.items.get("columns");
        if (headerColumn && headerColumn.menu) {
            headerColumn.menu.on("beforeShow", hideOrderColumn);
        }
        // fix for SPR 10082346
        currentTable.on("afterrender", setModifiableForOrderColumnToTrue());
    }
}
// hides order column from header columns menu
function hideOrderColumn() {
    currentTable.view.hmenu.items.get("columns").menu.items.get("col-" + orderColumn).hide();
}

function addListnersOnTableAscDscSort(table) {
    currentTable = table;
    setMoveActionToolBarButtons();
    handleSortChange(table);
    table.on("sortChange", handleSortChange);
    addListnerOnTableHMenu();

}

// for a sorted column the value is displayed in scroll tooltip
// to avoid this for hidden column sequenceOrder, just set the modifiable flag to true
// fix for SPR 10082346
// https://bla-opengrok/xref/wnc-main/ClientArchitecture/CommonComponents/src_web/netmarkets/javascript/util/jsfrags/table/scroll.jsfrag#403
function setModifiableForOrderColumnToTrue() {
    if (currentTable) {
        var col = currentTable.colModel.getColumnById(orderColumn);
        if (col) {
            col.modifiable = true;
        }
    }
}

function addRemoveSort(table) {
    currentTable = table;
    addListnerOnTableHMenu();
    if (isRemoveSortValid(table)) {
        var removeSortItem = {
            itemId: 'defaultSort',
            text: bundleHandler.get(sortByDefaultOrder),
            cls: "xg-hmenu-sort-default"
        };
        table.getView().hmenu.insert(2, removeSortItem);
        table.getView().hmenu.items.items[2].disable();
        table.getView().hmenu.items.items[2].addListener("click", handleRemoveSortClick);
        table.getView().hmenu.addListener("beforeshow", handleEnableRemoveSort);
        table.getView().hmenu.addListener("beforehide", handleDisableRemoveSort);
    }
}

function isRemoveSortValid(table) {
    // hide for manage choices
    if (table.id == "choicecomponent.managechoicetable") {
        return false;
    }
    // hide for rules in Product and Library context i.e. global rules
    var context = Ext.getDom("contextOid");
    if (context) {
        var contextOid = context.getValue();
        if (contextOid.indexOf("PDMLinkProduct") > -1 || contextOid.indexOf("WTLibrary") > -1) {
            return false;
        }
    }
    return true;
}

function handleRemoveSortClick() {
    clearGroup(currentTable);
    sortTableByColumn(currentTable, orderColumn);
}

function clearGroup(table) {
    if (table) {
        var view = table.getView();
        if (view) {
            var hmenu = view.hmenu;
            if (hmenu) {
                var items = hmenu.items;
                if (items) {
                    var showGroups = items.get("showGroups");
                    if (showGroups) {
                        showGroups.setChecked(false)
                    }
                }
            }
        }
    }
}

function handleDisableRemoveSort() {
    currentTable.getView().hmenu.items.items[2].disable();
}

function handleEnableRemoveSort() {
    var sortString = PTC.jca.getMultiColumnSortString(currentTable.id);
    if (sortString) {
        var sortArr = sortString.split(PTC.jca.SORT_DELIMITER);
        if (sortArr) {
            // var sortColumnName = sortState.field;
            var clickedColumn = getClickedColumn(currentTable);
            if (clickedColumn && clickedColumn.name && !isNotInArray(sortArr, clickedColumn.name)) {
                currentTable.getView().hmenu.items.items[2].enable();
            }
        }
    }
}

function getClickedColumn(table) {
    if (table) {
        var clickedColumnIndex = table.getView().activeHdIndex;
        return table.getView().getColumnData()[clickedColumnIndex];
    }
}

function handleSortChange(table) {
    var sortState = currentTable.getStore().getSortState();
    if (sortState) {
        var sortColumnName = sortState.field;
        if (sortColumnName == orderColumn) {
            enableMoveButtons();
        } else {
            disableMoveButtons();
        }
        handleShiftClickFristTime(table, sortState, orderColumn, sortColumnName);
    } else {
        enableMoveButtons();
    }
}

function handleShiftClickFristTime(table, sortState, orderColumn, sortColumnName) {
    if (sortState.direction && sortColumnName != orderColumn) {
        var sortString = PTC.jca.getMultiColumnSortString(table.id);
        if (sortString) {
            var sortArr = sortString.split(PTC.jca.SORT_DELIMITER);
            if (sortArr && !isNotInArray(sortArr, orderColumn)) {
                sortTableByColumn(table, sortColumnName, sortState.direction);
            }
        }
    }
}

function disableMoveButtons() {
    if (moveUpButton) {
        moveUpButton.disable();
        moveDownButton.disable();
        moveUpButtonDropDown.disable();
        moveDownButtonDropDown.disable();
    }
}

function enableMoveButtons() {
    if (moveUpButton) {
        moveUpButton.enable();
        moveDownButton.enable();
        moveUpButtonDropDown.enable();
        moveDownButtonDropDown.enable();
    }
}

function hideMoveButtons() {
    if (moveUpButton) {
        moveUpButton.hide();
        moveDownButton.hide();
        moveUpButtonDropDown.hide();
        moveDownButtonDropDown.hide();
    }
}

function showMoveButtons() {
    if (moveUpButton) {
        moveUpButton.show();
        moveDownButton.show();
        moveUpButtonDropDown.show();
        moveDownButtonDropDown.show();
    }
}

function setMoveActionToolBarButtons() {
    moveUpButton = Ext.getCmp("optionmanager.mvc.treetablemoveUp_shortcutbar");
    moveDownButton = Ext.getCmp("optionmanager.mvc.treetablemoveDown_shortcutbar");
    moveUpButtonDropDown = Ext.getCmp("moveUp__optionmanager.mvc.treetable");
    moveDownButtonDropDown = Ext.getCmp("moveDown__optionmanager.mvc.treetable");
    enableOrderButton = Ext.getCmp("optionmanager.mvc.treetableenableOrder_shortcutbar");
    disableOrderButton = Ext.getCmp("optionmanager.mvc.treetabledisableOrder_shortcutbar");
    enableOrderButtonDropDown = Ext.getCmp("enableOrder__optionmanager.mvc.treetable");
    disableOrderButtonDropDown = Ext.getCmp("disableOrder__optionmanager.mvc.treetable");
    manageChoicesButtonDropDown = Ext.getCmp("manageChoices__optionmanager.mvc.treetable");
    manageChoicesButton = Ext.getCmp("optionmanager.mvc.treetablemanageChoices_shortcutbar");
}

// ---------------- enable disable order handlers -------------------//

var prevSortSate;

function handleDisableOrderClick(target, table) {
    showManageChoices();
    hideMoveButtons();
    hideDisableOrder();
    showEnableOrder();
    hideRemoveSort();
    table.store.baseParams["hideGroup"] = isDisableOrderVisible();
    setOrderStatusLocally(isDisableOrderVisible());
    reloadTable(table);
    sortByDefaultColumn(table);
}

function handleEnableOrderClick(target, table) {
    prevSortSate = PTC.jca.getMultiColumnSortString(table.id);
    disableMoveButtons();
    hideManageChoices();
    showMoveButtons();
    hideEnableOrder();
    showDisableOrder();
    showRemoveSort();
    table.store.baseParams["hideGroup"] = isDisableOrderVisible();
    setOrderStatusLocally(isDisableOrderVisible());
    reloadTable(table);
    sortTableByColumn(table, orderColumn);
    enableMoveButtons();
}

function reloadTable(table) {
    PTC.jca.table.Utils.reload(table.id, {}, true);
    table.store.reload();
}

function setHideGroupOnExpand() {
    if (currentTable) {
        currentTable.store.baseParams["hideGroup"] = isDisableOrderVisible();
    }
}

function hideDisableOrder() {
    if (disableOrderButton) {
        disableOrderButton.hide();
        disableOrderButtonDropDown.hide();
        disableOrderButton.disable();
        disableOrderButtonDropDown.disable();
    }
}

function hideEnableOrder() {
    if (enableOrderButton) {
        enableOrderButton.hide();
        enableOrderButtonDropDown.hide();
        enableOrderButton.enable();
        enableOrderButtonDropDown.enable();
    }
}
function showDisableOrder() {
    if (disableOrderButton) {
        disableOrderButton.show();
        disableOrderButtonDropDown.show();
        disableOrderButton.enable();
        disableOrderButtonDropDown.enable();
    }
}

function showEnableOrder() {
    if (enableOrderButton) {
        enableOrderButton.show();
        enableOrderButtonDropDown.show();
        enableOrderButton.enable();
        enableOrderButtonDropDown.enable();
    }
}

function showManageChoices() {
    if (manageChoicesButton) {
        manageChoicesButton.show();
        manageChoicesButtonDropDown.show();
        manageChoicesButton.enable();
        manageChoicesButtonDropDown.enable();
    }
}

function hideManageChoices() {
    if (manageChoicesButton) {
        manageChoicesButton.hide();
        manageChoicesButtonDropDown.hide();
        manageChoicesButton.disable();
        manageChoicesButtonDropDown.disable();
    }
}

function hideRemoveSort() {
    if (currentTable) {
        currentTable.getView().hmenu.items.items[2].hide();
    }
}
function showRemoveSort() {
    if (currentTable) {
        currentTable.getView().hmenu.items.items[2].show();
    }
}

function isDisableOrderVisible() {
    if (disableOrderButton) {
        return disableOrderButton.isVisible();
    }
    return false;
}

function setIntialStatusOfToolBarButtons() {
    if (!OPTIONMANAGER.isGroupDependentOrdering && hasGroup()) {
        if (isOrderingEnabled()) {
            hideManageChoices();
            hideEnableOrder();
            hideManageChoices();
            showDisableOrder();
        } else {
            hideMoveButtons();
            hideDisableOrder();
            hideRemoveSort();
            showEnableOrder();
        }
    } else {
        hideDisableOrder();
        hideEnableOrder();
    }
}

function isOrderingEnabled() {
    if (currentTable) {
        var isHideGroup = currentTable.store.baseParams["hideGroup"];
        if (isHideGroup && isHideGroup != "false") {
            return true;
        }
    }
    return getHideGroupState();
}

// table sorting handlers
function sortByDefaultColumn(table) {
    if (table) {
        if (prevSortSate) {
            // sort by previous sort
            applyMultiSortString(table, prevSortSate);
        } else {
            // sort by default sort for view
            var defaultSortInfo = table.store.jsca_table.jcaTableConfig.serverSortInfo;
            if (defaultSortInfo) {
                applyMultiSortString(table, defaultSortInfo);
            } else {
                // sort by identity
                sortTableByColumn(table, "ocmobjectname");
            }
        }
    }
}

// applies multisort string on the gievn table
function applyMultiSortString(table, multiSortString) {
    var sortArr = multiSortString.split(PTC.jca.SORT_DELIMITER);
    if (sortArr.length >= 2) {
        sortTableBySortArray(table, sortArr, 0, 1);
    }
    if (sortArr.length >= 4) {
        table.store.shiftKeyOn = true;
        sortTableBySortArray(table, sortArr, 2, 3);
    }
    if (sortArr.length >= 6) {
        table.store.shiftKeyOn = true;
        sortTableBySortArray(table, sortArr, 4, 5);
    }
    table.store.shiftKeyOn = false;
}

function sortTableBySortArray(table, sortArr, colIndex, dirIndex) {
    sortColumn = sortArr[colIndex];
    sortDir = getSortDirection(sortArr[dirIndex]);
    sortTableByColumn(table, sortColumn, sortDir);
}
// returns sort direction
function getSortDirection(dir) {
    if (dir == 'd') {
        return 'DESC';
    } else {
        return 'ASC';
    }
}

// sort the table by given column name in given direction
function sortTableByColumn(table, columnName, direction) {
    PTC.jca.handleSortOnHdClick(table);
    if (direction) {
        table.store.sort(columnName, direction);
    } else {
        table.store.sort(columnName, "ASC");
    }
}

// persisting enable order status in session
function setOrderStatusLocally(status) {
    var provider = getProvider();
    var key = getKeyForOrder();
    if (key) {
        provider.set(key, status);
    }
}

function getHideGroupState() {
    if (!OPTIONMANAGER.isGroupDependentOrdering) {
        var provider = getProvider();
        var key = getKeyForOrder();
        if (key && provider.get(key)) {
            return true;
        }
    } else {
        setOrderStatusLocally(false);
    }
    return false;
}

function getKeyForOrder() {
    return $('omcOrderKey').value;
}

function hasGroup() {
    return ($('hasGroup') && $('hasGroup').value === 'true');
}

// default sort support for selected choices table on variant spec info page & edit filter textual entry mode
Ext.ComponentMgr.onAvailable('variantspec.choices', selectedChoicesTableListner);
Ext.ComponentMgr.onAvailable('selectedchoicecomponent.table', selectedChoicesTableListner);
function selectedChoicesTableListner(table) {
    table.on('datarendered', function() {
        addRemoveSort(this);
    });
}
//# sourceURL=http://vpsplm05.chnsoftcell.com/Windchill/netmarkets/javascript/ato/OptionSetOrderingHandler.js