/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [1.0, 2000, 4000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 2000, 4000, "T01 Open home page"], "isController": true}, {"data": [1.0, 2000, 4000, "T06 Checkout"], "isController": true}, {"data": [1.0, 2000, 4000, "T04 View product details"], "isController": true}, {"data": [1.0, 2000, 4000, "05 GET cart page"], "isController": false}, {"data": [1.0, 2000, 4000, "04 GET product details"], "isController": false}, {"data": [1.0, 2000, 4000, "T05 Add to cart"], "isController": true}, {"data": [1.0, 2000, 4000, "06a GET checkout information"], "isController": false}, {"data": [1.0, 2000, 4000, "06b GET checkout overview"], "isController": false}, {"data": [1.0, 2000, 4000, "03 GET product list"], "isController": false}, {"data": [1.0, 2000, 4000, "06c GET checkout complete"], "isController": false}, {"data": [1.0, 2000, 4000, "01 GET home page"], "isController": false}, {"data": [1.0, 2000, 4000, "02 GET products page after login"], "isController": false}, {"data": [1.0, 2000, 4000, "T03 Search product (browse list)"], "isController": true}, {"data": [1.0, 2000, 4000, "T02 Login"], "isController": true}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 2239, 0, 0.0, 166.49218401071903, 88, 1495, 102.0, 424.0, 627.0, 878.7999999999997, 12.604497987446168, 336.2550346831283, 3.2379477668393055], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["T01 Open home page", 310, 0, 0.0, 533.1032258064517, 0, 1495, 443.5, 864.9000000000001, 893.25, 1117.1199999999985, 1.7275199500691008, 317.78107703032356, 1.2136175939547946], "isController": true}, {"data": ["T06 Checkout", 265, 0, 0.0, 311.13962264150973, 200, 681, 305.0, 323.4, 368.5999999999999, 536.7799999999995, 1.6980104443661295, 7.073938042642489, 0.9540671154647102], "isController": true}, {"data": ["T04 View product details", 289, 0, 0.0, 102.99307958477513, 0, 324, 101.0, 108.0, 116.0, 312.4000000000001, 1.7035273035933227, 2.2982387152368435, 0.3131771834180185], "isController": true}, {"data": ["05 GET cart page", 273, 0, 0.0, 103.72893772893771, 88, 410, 101.0, 108.0, 114.0, 216.339999999999, 1.7042368701970798, 2.381604454347677, 0.2995728873393304], "isController": false}, {"data": ["04 GET product details", 279, 0, 0.0, 106.68458781362011, 91, 324, 101.0, 108.0, 116.0, 312.79999999999995, 1.688882431990702, 2.3601472267370065, 0.32161335374822936], "isController": false}, {"data": ["T05 Add to cart", 278, 0, 0.0, 101.86330935251796, 0, 410, 101.0, 108.0, 114.0, 210.88999999999777, 1.688009666587731, 2.316500816301437, 0.2913837504781682], "isController": true}, {"data": ["06a GET checkout information", 272, 0, 0.0, 102.10661764705883, 90, 222, 101.0, 109.0, 111.0, 159.07999999999993, 1.7103260937912648, 2.390113906460254, 0.32235638291183016], "isController": false}, {"data": ["06b GET checkout overview", 266, 0, 0.0, 103.5526315789474, 89, 478, 101.0, 109.0, 111.64999999999998, 197.14999999999912, 1.709819247679531, 2.389405608817782, 0.3222608542989741], "isController": false}, {"data": ["03 GET product list", 289, 0, 0.0, 109.3667820069203, 90, 327, 101.0, 112.0, 119.0, 319.1, 1.702473593986557, 2.3791403447214483, 0.30757579578858696], "isController": false}, {"data": ["06c GET checkout complete", 260, 0, 0.0, 107.3384615384616, 90, 326, 101.0, 108.0, 115.94999999999999, 324.78, 1.705700977497868, 2.3836504871088366, 0.321484656891688], "isController": false}, {"data": ["01 GET home page", 303, 0, 0.0, 545.4191419141913, 223, 1495, 446.0, 865.0, 895.0, 1124.6799999999978, 1.7057449263940103, 321.0244530128494, 1.2260041658456948], "isController": false}, {"data": ["02 GET products page after login", 297, 0, 0.0, 116.4915824915825, 89, 498, 101.0, 111.0, 308.09999999999997, 328.1999999999998, 1.7247286601123106, 2.4102409302936687, 0.31159648644607174], "isController": false}, {"data": ["T03 Search product (browse list)", 297, 0, 0.0, 106.42087542087532, 0, 327, 101.0, 112.0, 118.19999999999993, 319.02, 1.7257408483439862, 2.346695008352702, 0.3033812554474143], "isController": true}, {"data": ["T02 Login", 301, 0, 0.0, 114.94352159468441, 0, 498, 101.0, 110.80000000000001, 308.0, 327.9000000000001, 1.7169487368162863, 2.3674834918373633, 0.3060687952410288], "isController": true}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 2239, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
